import { MongoClient } from 'mongodb';
import { randomUUID } from 'node:crypto';
import prices from './data/mspData.json' with { type: 'json' };
import { ApiError } from './utils/ApiError.js';

export function record(fields) {
    return { ...fields, id: randomUUID(), created_at: new Date() };
}
export function required(value, message = 'Record not found', status = 404) {
    if (!value) throw new ApiError(status, message);
    return value;
}
export const atomic = (db, work) =>
    db.client.withSession((session) =>
        session.withTransaction(() => work(session))
    );

export async function connect(uri) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    try {
        await client.connect();
        const db = client.db();
        const hello = await db.command({ hello: 1 });
        if (!hello.setName && hello.msg !== 'isdbgrid')
            throw new Error(
                'Configure MongoDB as a replica set for transactions'
            );
        for (const name of [
            'users',
            'products',
            'cart',
            'wishlist',
            'orders',
            'equipment',
            'bookings',
            'rates',
            'listings',
            'transactions',
            'pickupRequests',
        ]) {
            await db.collection(name).createIndex({ id: 1 }, { unique: true });
        }
        await db
            .collection('users')
            .createIndex({ portal: 1, email: 1 }, { unique: true });
        await db
            .collection('sessions')
            .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
        await db
            .collection('emailCodes')
            .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
        for (const name of ['cart', 'wishlist'])
            await db
                .collection(name)
                .createIndex({ user_id: 1, product_id: 1 }, { unique: true });
        await db.collection('equipment').createIndex({ location: '2dsphere' });
        await db
            .collection('bookings')
            .createIndex({ equipment_id: 1, end_time: 1 });
        for (const [name, field] of [
            ['orders', 'buyer_id'],
            ['orders', 'seller_id'],
            ['products', 'seller_id'],
            ['equipment', 'owner_id'],
            ['listings', 'store_id'],
            ['pickupRequests', 'store_id'],
            ['pickupRequests', 'farmer_id'],
            ['transactions', 'store_id'],
            ['transactions', 'farmer_id'],
        ]) {
            await db
                .collection(name)
                .createIndex({ [field]: 1, created_at: -1 });
        }
        await db
            .collection('pickupRequests')
            .createIndex(
                { listing_id: 1, farmer_id: 1 },
                { unique: true, partialFilterExpression: { status: 'pending' } }
            );
        await db.collection('rates').bulkWrite(
            Object.entries(prices).map(([crop, price], index) => ({
                updateOne: {
                    filter: { id: index + 1 },
                    update: {
                        $setOnInsert: {
                            crop_name: crop[0].toUpperCase() + crop.slice(1),
                            msp_per_kg:
                                Number(price.replace(/[^0-9]/g, '')) / 100,
                            season: '2024-25',
                        },
                    },
                    upsert: true,
                },
            }))
        );
        return db;
    } catch (err) {
        await client.close();
        throw err;
    }
}
