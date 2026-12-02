import { Router } from 'express';
import { z } from 'zod';
import { atomic, record, required } from '../database.js';
import { allow } from './auth.js';
const router = Router();
const seller = allow('store');
const quantity = z.number().int().positive().max(100000);
const productSchema = z.object({
    title: z.string().trim().min(1).max(250),
    description: z.string().max(5000).default(''),
    price: z.number().positive().max(10000000).multipleOf(0.01),
    category: z.string().trim().min(1).max(100),
    stock_quantity: z.number().int().min(0).max(10000000),
    image_url: z
        .string()
        .max(2048)
        .regex(/^(https?:\/\/|\/images\/)/)
        .nullish(),
});
const latest = { created_at: -1 };
const owned = (req) => ({ id: req.params.id, seller_id: req.user.id });

router.get('/products', async (req, res) => {
    const filter = req.query.mine === 'true' ? { seller_id: req.user.id } : {};
    res.json(
        await req.db.collection('products').find(filter).sort(latest).toArray()
    );
});
router.get('/products/:id', async (req, res) =>
    res.json(
        required(
            await req.db.collection('products').findOne({ id: req.params.id })
        )
    )
);
router.post('/products', seller, async (req, res) => {
    const product = record({
        ...productSchema.parse(req.body),
        seller_id: req.user.id,
        seller: req.user.full_name,
    });
    await req.db.collection('products').insertOne(product);
    res.status(201).json(product);
});
router.patch('/products/:id', seller, async (req, res) => {
    const product = await req.db
        .collection('products')
        .findOneAndUpdate(
            owned(req),
            { $set: productSchema.partial().parse(req.body) },
            { returnDocument: 'after' }
        );
    res.json(required(product));
});
router.delete('/products/:id', seller, async (req, res) => {
    await atomic(req.db, async (session) => {
        required(
            await req.db
                .collection('products')
                .findOneAndDelete(owned(req), { session })
        );
        for (const name of ['cart', 'wishlist'])
            await req.db
                .collection(name)
                .deleteMany({ product_id: req.params.id }, { session });
    });
    res.json({ success: true });
});

for (const name of ['cart', 'wishlist']) {
    router.get('/' + name, async (req, res) => {
        const rows = await req.db
            .collection(name)
            .aggregate([
                { $match: { user_id: req.user.id } },
                { $sort: { created_at: 1 } },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'product_id',
                        foreignField: 'id',
                        as: 'product',
                    },
                },
                { $unwind: '$product' },
            ])
            .toArray();
        res.json(rows);
    });
    router.delete('/' + name + '/:id', async (req, res) => {
        await req.db
            .collection(name)
            .deleteOne({
                user_id: req.user.id,
                [name === 'cart' ? 'id' : 'product_id']: req.params.id,
            });
        res.json({ success: true });
    });
}
router.post('/wishlist', async (req, res) => {
    const product_id = z.string().uuid().parse(req.body?.product_id);
    required(await req.db.collection('products').findOne({ id: product_id }));
    const key = { user_id: req.user.id, product_id };
    await req.db
        .collection('wishlist')
        .updateOne(key, { $setOnInsert: record(key) }, { upsert: true });
    res.json({ success: true });
});
async function addToCart(db, user_id, product_id, count, session) {
    const cart = db.collection('cart');
    const product = required(
        await db
            .collection('products')
            .findOne({ id: product_id }, { session }),
        'Product unavailable'
    );
    const key = { user_id, product_id };
    const previous = await cart.findOne(key, { session });
    const next = quantity.parse((previous?.quantity || 0) + count);
    required(next <= product.stock_quantity, 'Insufficient stock', 409);
    return cart.findOneAndUpdate(
        key,
        { $setOnInsert: record(key), $set: { quantity: next } },
        { upsert: true, returnDocument: 'after', session }
    );
}
router.post('/cart', async (req, res) => {
    const {
        product_id,
        quantity: count,
        move,
    } = z
        .object({
            product_id: z.string().uuid(),
            quantity,
            move: z.boolean().optional(),
        })
        .parse(req.body);
    const row = await atomic(req.db, async (session) => {
        const item = await addToCart(
            req.db,
            req.user.id,
            product_id,
            count,
            session
        );
        if (move)
            await req.db
                .collection('wishlist')
                .deleteOne({ user_id: req.user.id, product_id }, { session });
        return item;
    });
    res.json(row);
});
router.patch('/cart/:id', async (req, res) => {
    const count = quantity.parse(req.body?.quantity);
    const key = { user_id: req.user.id, id: req.params.id };
    const cart = req.db.collection('cart');
    const item = required(await cart.findOne(key));
    required(
        await req.db
            .collection('products')
            .findOne({ id: item.product_id, stock_quantity: { $gte: count } }),
        'Insufficient stock',
        409
    );
    res.json(
        required(
            await cart.findOneAndUpdate(
                key,
                { $set: { quantity: count } },
                { returnDocument: 'after' }
            )
        )
    );
});
router.delete('/cart', async (req, res) => {
    await req.db.collection('cart').deleteMany({ user_id: req.user.id });
    res.json({ success: true });
});
router.post('/checkout', async (req, res) => {
    const { db, user } = req;
    const orders = await atomic(db, async (session) => {
        const rows = await db
            .collection('cart')
            .find({ user_id: user.id }, { session })
            .toArray();
        required(rows.length, 'Cart is empty', 409);
        const groups = new Map();
        for (const { product_id, quantity } of rows) {
            const product = required(
                await db
                    .collection('products')
                    .findOneAndUpdate(
                        { id: product_id, stock_quantity: { $gte: quantity } },
                        { $inc: { stock_quantity: -quantity } },
                        { session }
                    ),
                'Insufficient stock or unavailable item',
                409
            );
            const { seller_id, title, category, image_url, price } = product;
            if (!groups.has(seller_id)) groups.set(seller_id, []);
            groups
                .get(seller_id)
                .push(
                    record({
                        product_id,
                        quantity,
                        price_at_purchase: price,
                        product: { seller_id, title, category, image_url },
                    })
                );
        }
        const orders = Array.from(groups, ([seller_id, items]) =>
            record({
                seller_id,
                buyer_id: user.id,
                buyer: {
                    full_name: user.full_name,
                    email: user.email,
                    phone: user.phone,
                },
                status: 'pending',
                items,
                total_amount:
                    items.reduce(
                        (sum, i) =>
                            sum +
                            Math.round(i.price_at_purchase * 100) * i.quantity,
                        0
                    ) / 100,
            })
        );
        // One shipping charge per cart, assigned to the first seller's order.
        const subtotal = orders.reduce(
            (sum, order) => sum + Math.round(order.total_amount * 100),
            0
        );
        orders[0].shipping = subtotal < 500000 ? 99 : 0;
        orders[0].total_amount =
            Math.round(
                orders[0].total_amount * 100 + orders[0].shipping * 100
            ) / 100;
        await db.collection('orders').insertMany(orders, { session });
        await db
            .collection('cart')
            .deleteMany({ user_id: user.id }, { session });
        return orders;
    });
    res.status(201).json(orders);
});
router.get('/orders', async (req, res) =>
    res.json(
        await req.db
            .collection('orders')
            .find({ buyer_id: req.user.id })
            .sort(latest)
            .toArray()
    )
);
router.post('/orders/:id/reorder', async (req, res) => {
    const order = required(
        await req.db
            .collection('orders')
            .findOne({ buyer_id: req.user.id, id: req.params.id })
    );
    await atomic(req.db, async (session) => {
        for (const item of order.items)
            await addToCart(
                req.db,
                req.user.id,
                item.product_id,
                item.quantity,
                session
            );
    });
    res.json({ success: true });
});
router.get('/sales', seller, async (req, res) => {
    const orders = await req.db
        .collection('orders')
        .find({ seller_id: req.user.id })
        .sort(latest)
        .toArray();
    res.json(
        orders.flatMap(({ items, ...order }) =>
            items.map((item) => ({ ...item, order_id: order.id, order }))
        )
    );
});
router.patch('/sales/:id', seller, async (req, res) => {
    const status = z
        .enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
        .parse(req.body?.status);
    await atomic(req.db, async (session) => {
        const order = required(
            await req.db
                .collection('orders')
                .findOneAndUpdate(owned(req), { $set: { status } }, { session })
        );
        required(
            !['cancelled', 'delivered'].includes(order.status) ||
                status === order.status,
            'Order already closed',
            409
        );
        if (status === 'cancelled' && order.status !== status) {
            for (const item of order.items)
                await req.db
                    .collection('products')
                    .updateOne(
                        { id: item.product_id },
                        { $inc: { stock_quantity: item.quantity } },
                        { session }
                    );
        }
    });
    res.json({ status });
});
router.get('/stats', async (req, res) => {
    const { id, business_type } = req.user;
    const count = (collection, query) => req.db.collection(collection).countDocuments(query);
    if (business_type === 'tractor') {
        const [equipment, bookings, upcoming] = await Promise.all([
            count('equipment', { owner_id: id }),
            count('bookings', { owner_id: id }),
            count('bookings', { owner_id: id, start_time: { $gt: new Date() } }),
        ]);
        return res.json({ equipment, bookings, upcoming });
    }
    if (business_type === 'store') {
        const [products, orders, pending] = await Promise.all([
            count('products', { seller_id: id }),
            count('orders', { seller_id: id }),
            count('orders', { seller_id: id, status: 'pending' }),
        ]);
        return res.json({ products, orders, pending });
    }
    const [orders, wishlist, cart, bookings] = await Promise.all([
        count('orders', { buyer_id: id }),
        count('wishlist', { user_id: id }),
        count('cart', { user_id: id }),
        count('bookings', { renter_id: id, end_time: { $gt: new Date() } }),
    ]);
    res.json({ orders, wishlist, cart, bookings });
});
export default router;
