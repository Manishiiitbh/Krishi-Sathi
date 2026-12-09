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
router.get('/transactions', async (req, res) => {
    const field = req.user.role === 'store_owner' ? 'store_id' : 'farmer_id';
    res.json(
        await req.db
            .collection('transactions')
            .find({ [field]: req.user.id })
            .sort({ created_at: -1 })
            .toArray()
    );
});
router.post('/transactions', async (req, res) => {
    required(
        req.user.account_type === 'farmer',
        'Only farmers can sell crops',
        403
    );
    const { listing_id, sold_weight_kg } = z
        .object({ listing_id: z.string().uuid(), sold_weight_kg: weight })
        .parse(req.body);
    const sale = await atomic(req.db, async (session) => {
        const listings = req.db.collection('listings');
        const listing = required(
            await listings.findOne(
                { id: listing_id, is_active: true },
                { session }
            ),
            'Listing closed',
            409
        );
        const {
            store_id,
            msp_rates,
            offered_price_per_kg,
            required_weight_kg,
        } = listing;
        const remaining =
            Math.round((required_weight_kg - sold_weight_kg) * 1000) / 1000;
        required(remaining >= 0, 'Requested weight no longer available', 409);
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
        const value = (price) =>
            Math.round(
                (Math.round(price * 100) * Math.round(sold_weight_kg * 1000)) /
                    1000
            ) / 100;
        const tx = record({
            listing_id,
            store_id,
            farmer_id: req.user.id,
            sold_weight_kg,
            total_earnings: value(offered_price_per_kg),
            msp_value: value(msp_rates.msp_per_kg),
            store_listings: { store_id, msp_rates },
            profiles: {
                id: req.user.id,
                name: 'Farmer ' + req.user.id.slice(0, 8),
            },
        });
        await req.db.collection('transactions').insertOne(tx, { session });
        return tx;
    });
    res.status(201).json(sale);
});
export default router;
