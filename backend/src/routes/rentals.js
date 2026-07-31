import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { atomic, record, required } from '../database.js';
import { allow } from './auth.js';
import { sendBookingNotifications } from '../controllers/booking.controller.js';

const router = Router();
const equipment = z.object({
    title: z.string().trim().min(1).max(150),
    type: z.string().trim().min(1).max(100),
    rate_per_hour: z.number().int().positive().max(1000000),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
});
router.get('/equipment', async (req, res) => {
    const filter = req.query.mine === 'true' ? { owner_id: req.user.id } : {};
    res.json(await req.db.collection('equipment').find(filter).toArray());
});
router.post('/equipment', allow('tractor'), async (req, res) => {
    const fields = equipment.parse(req.body);
    const machine = record({
        ...fields,
        owner_id: req.user.id,
        profiles: { full_name: req.user.full_name },
        location: { type: 'Point', coordinates: [fields.lng, fields.lat] },
    });
    await req.db.collection('equipment').insertOne(machine);
    res.status(201).json(machine);
});
router.delete('/equipment/:id', allow('tractor'), async (req, res) => {
    await atomic(req.db, async (session) => {
        required(
            await req.db
                .collection('equipment')
                .findOneAndDelete(
                    { id: req.params.id, owner_id: req.user.id },
                    { session }
                )
        );
        const active = await req.db
            .collection('bookings')
            .findOne(
                { equipment_id: req.params.id, end_time: { $gt: new Date() } },
                { session }
            );
        required(!active, 'Equipment has an active or upcoming booking', 409);
    });
    res.json({ success: true });
});
router.get('/bookings', async (req, res) => {
    const bookings = req.db.collection('bookings');
    const filter =
        req.query.mine === 'true'
            ? { owner_id: req.user.id }
            : {
                  $or: [
                      { renter_id: req.user.id },
                      { end_time: { $gt: new Date() } },
                  ],
              };
    const rows = await bookings.find(filter).sort({ start_time: -1 }).toArray();
    res.json(
        rows.map((row) => {
            if (row.owner_id === req.user.id || row.renter_id === req.user.id)
                return row;
            const { equipment_id, start_time, end_time } = row;
            return { equipment_id, start_time, end_time };
        })
    );
});
router.post(
    '/bookings',
    rateLimit({ limit: 15, windowMs: 60000 }),
    async (req, res) => {
        const date = z
            .string()
            .datetime({ offset: true })
            .pipe(z.coerce.date());
        const { equipment_id, start_time, end_time } = z
            .object({
                equipment_id: z.string().uuid(),
                start_time: date,
                end_time: date,
            })
            .parse(req.body);
        const hours = (end_time - start_time) / 3600000;
        required(
            start_time >= new Date() && hours > 0 && hours <= 24 * 365,
            'Select a valid future booking period',
            400
        );
        const { db, user } = req;
        const { machine, booking } = await atomic(db, async (session) => {
            // Write the equipment first so concurrent bookings retry against the latest schedule.
            const machine = required(
                await db
                    .collection('equipment')
                    .findOneAndUpdate(
                        { id: equipment_id },
                        { $inc: { schedule_version: 1 } },
                        { session }
                    )
            );
            required(
                machine.owner_id !== user.id,
                'You cannot book your own equipment',
                409
            );
            const overlap = await db
                .collection('bookings')
                .findOne(
                    {
                        equipment_id,
                        start_time: { $lt: end_time },
                        end_time: { $gt: start_time },
                    },
                    { session }
                );
            required(!overlap, 'This time slot is unavailable', 409);
            const booking = record({
                equipment_id,
                start_time,
                end_time,
                total_cost: Math.round(hours * machine.rate_per_hour),
                renter_id: user.id,
                owner_id: machine.owner_id,
                equipment: { title: machine.title },
                profiles: {
                    full_name: user.full_name,
                    email: user.email,
                    phone: user.phone,
                },
            });
            required(booking.total_cost > 0, 'Booking period too short', 400);
            await db.collection('bookings').insertOne(booking, { session });
            return { booking, machine };
        });
        res.status(201).json(booking);
        db.collection('users')
            .findOne(
                { id: machine.owner_id },
                { projection: { email: 1, phone: 1 } }
            )
            .then((owner) =>
                sendBookingNotifications(owner, user, machine, booking)
            )
            .catch(() =>
                console.warn('Notification failed for booking', booking.id)
            );
    }
);
export default router;
