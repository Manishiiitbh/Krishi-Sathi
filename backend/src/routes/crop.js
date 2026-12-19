import { Router } from 'express';
import { z } from 'zod';
import { atomic, record, required } from '../database.js';
import { allow } from './auth.js';
const router = Router();
router.use((req, res, next) => {
    required(
        req.user.portal === 'crop' || req.user.account_type === 'farmer',
        'A farmer account is required to sell crops',
        403
    );
    next();
});
const location = z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    label: z.string().trim().min(2).max(160),
});
const weight = z.number().positive().max(1000000).multipleOf(0.001);
router.get('/rates', async (req, res) =>
    res.json(await req.db.collection('rates').find().sort({ id: 1 }).toArray())
);
router.get('/listings', async (req, res) => {
    const filter =
        req.user.role === 'store_owner'
            ? { store_id: req.user.id }
            : { is_active: true, required_weight_kg: { $gt: 0 } };
    res.json(
        await req.db
            .collection('listings')
            .find(filter)
            .sort({ created_at: -1 })
            .toArray()
    );
});
router.post('/listings', allow('store_owner'), async (req, res) => {
    const fields = z
        .object({
            crop_id: z.number().int(),
            store_location: location,
            offered_price_per_kg: z
                .number()
                .positive()
                .max(1000000)
                .multipleOf(0.01),
            required_weight_kg: weight,
        })
        .parse(req.body);
    const msp_rates = required(
        await req.db.collection('rates').findOne({ id: fields.crop_id }),
        'Unknown crop'
    );
    const listing = record({
        ...fields,
        store_id: req.user.id,
        is_active: true,
        msp_rates,
    });
    await req.db.collection('listings').insertOne(listing);
    res.status(201).json(listing);
});
// Only older listings lack a store pin. Never move an offer after farmers have seen it.
router.post(
    '/listings/:id/location',
    allow('store_owner'),
    async (req, res) => {
        const updated = await req.db
            .collection('listings')
            .findOneAndUpdate(
                {
                    id: z.string().uuid().parse(req.params.id),
                    store_id: req.user.id,
                    is_active: true,
                    store_location: null,
                },
                {
                    $set: {
                        store_location: location.parse(req.body.store_location),
                    },
                },
                { returnDocument: 'after' }
            );
        res.json(
            required(
                updated,
                'Requirement changed. Refresh and try again.',
                409
            )
        );
    }
);

function expireRequests(db, session, listing_id, remaining) {
    return db
        .collection('pickupRequests')
        .updateMany(
            {
                listing_id,
                status: 'pending',
                sold_weight_kg: { $gt: remaining },
            },
            {
                $set: { status: 'expired', decided_at: new Date() },
                $unset: { farm_location: '' },
            },
            { session }
        );
}
router.post('/listings/:id/close', allow('store_owner'), async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const listing = await atomic(req.db, async (session) => {
        const updated = required(
            await req.db
                .collection('listings')
                .findOneAndUpdate(
                    {
                        id,
                        store_id: req.user.id,
                        is_active: true,
                        required_weight_kg: weight.parse(
                            req.body?.required_weight_kg
                        ),
                    },
                    { $set: { is_active: false, closed_at: new Date() } },
                    { session, returnDocument: 'after' }
                ),
            'Requirement changed. Refresh and try again.',
            409
        );
        await expireRequests(req.db, session, id, 0);
        return updated;
    });
    res.json(listing);
});

for (const [path, collection] of [
    ['/transactions', 'transactions'],
    ['/requests', 'pickupRequests'],
]) {
    router.get(path, async (req, res) => {
        const field =
            req.user.role === 'store_owner' ? 'store_id' : 'farmer_id';
        const filter = { [field]: req.user.id };
        if (collection === 'pickupRequests')
            filter.status = { $ne: 'approved' };
        res.json(
            await req.db
                .collection(collection)
                .find(filter)
                .sort({ created_at: -1 })
                .toArray()
        );
    });
}

function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h =
        Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
        Math.cos(a.lat * rad) *
            Math.cos(b.lat * rad) *
            Math.sin(((a.lng - b.lng) * rad) / 2) ** 2;
    return Math.round(12742 * Math.asin(Math.min(1, Math.sqrt(h))) * 10) / 10;
}

router.post('/requests', async (req, res) => {
    required(
        req.user.account_type === 'farmer',
        'Only farmers can request pickup',
        403
    );
    const { listing_id, sold_weight_kg, farm_location } = z
        .object({
            listing_id: z.string().uuid(),
            sold_weight_kg: weight,
            farm_location: location,
        })
        .parse(req.body);
    const pickup = await atomic(req.db, async (session) => {
        // Serialize submission with close and approval without reserving any quantity.
        const listing = required(
            await req.db
                .collection('listings')
                .findOneAndUpdate(
                    {
                        id: listing_id,
                        is_active: true,
                        store_location: { $ne: null },
                        required_weight_kg: { $gte: sold_weight_kg },
                    },
                    { $inc: { request_revision: 1 } },
                    { session, returnDocument: 'after' }
                ),
            'Offer unavailable. Refresh the market and check the quantity and store location.',
            409
        );
        const requests = req.db.collection('pickupRequests');
        const farmer_id = req.user.id;
        required(
            !(await requests.findOne(
                { listing_id, farmer_id, status: 'pending' },
                { session }
            )),
            'You already have a pending request for this offer.',
            409
        );
        const { store_id, msp_rates, store_location, offered_price_per_kg } =
            listing;
        const value = (price) =>
            Math.round(
                (Math.round(price * 100) * Math.round(sold_weight_kg * 1000)) /
                    1000
            ) / 100;
        const item = record({
            listing_id,
            farmer_id,
            store_id,
            sold_weight_kg,
            farm_location,
            store_location,
            distance_km: distanceKm(farm_location, store_location),
            status: 'pending',
            offered_price_per_kg,
            total_earnings: value(offered_price_per_kg),
            msp_value: value(msp_rates.msp_per_kg),
            store_listings: { store_id, msp_rates },
            profiles: {
                id: farmer_id,
                name: 'Farmer ' + farmer_id.slice(0, 8),
            },
        });
        await requests.insertOne(item, { session });
        return item;
    });
    res.status(201).json(pickup);
});

router.post(
    '/requests/:id/decision',
    allow('store_owner'),
    async (req, res) => {
        const id = z.string().uuid().parse(req.params.id);
        const status = z.enum(['approved', 'declined']).parse(req.body?.status);
        const result = await atomic(req.db, async (session) => {
            const requests = req.db.collection('pickupRequests');
            const pending = required(
                await requests.findOne(
                    { id, store_id: req.user.id, status: 'pending' },
                    { session }
                ),
                'Request no longer pending. Refresh to see the latest status.',
                409
            );
            const { listing_id, sold_weight_kg } = pending;
            let remaining;
            if (status === 'approved') {
                const listings = req.db.collection('listings');
                const listing = required(
                    await listings.findOne(
                        {
                            id: listing_id,
                            store_id: req.user.id,
                            is_active: true,
                        },
                        { session }
                    ),
                    'Offer closed',
                    409
                );
                remaining =
                    Math.round(
                        (listing.required_weight_kg - sold_weight_kg) * 1000
                    ) / 1000;
                required(
                    remaining >= 0,
                    'Requested weight no longer available',
                    409
                );
                await listings.updateOne(
                    { id: listing_id },
                    {
                        $set: {
                            required_weight_kg: remaining,
                            is_active: remaining > 0,
                        },
                    },
                    { session }
                );
                const { _id, created_at, ...details } = pending;
                await req.db
                    .collection('transactions')
                    .insertOne(
                        record({
                            ...details,
                            status,
                            request_id: id,
                            requested_at: created_at,
                        }),
                        { session }
                    );
            }
            await requests.updateOne(
                { id },
                {
                    $set: { status, decided_at: new Date() },
                    $unset: { farm_location: '' },
                },
                { session }
            );
            if (status === 'approved')
                await expireRequests(req.db, session, listing_id, remaining);
            return { id, status };
        });
        res.json(result);
    }
);
export default router;
