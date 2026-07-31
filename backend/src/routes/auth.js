import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { z } from 'zod';
import { record, required } from '../database.js';

const derive = promisify(scrypt);
const digest = (token) => createHash('sha256').update(token).digest('hex');
const lifetime = 7 * 86400000;
const credentials = z.object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(256),
});
const storeProfile = z.object({
    full_name: z.string().trim().min(1).max(100),
    phone: z
        .string()
        .transform((s) => s.replace(/[ ()-]/g, ''))
        .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Invalid phone number')),
    account_type: z.enum(['farmer', 'business']),
    business_type: z.enum(['tractor', 'store']).nullish(),
});
const limiter = rateLimit({
    windowMs: 60000,
    limit: 25,
    handler: (_, res) =>
        res
            .status(429)
            .json({ message: 'Too many attempts. Try again in a minute.' }),
});

export function auth(portal) {
    const router = Router();
    const name = 'ks_' + portal;
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
    };
    async function issue(req, res, user) {
        const sessions = req.db.collection('sessions');
        const token = randomBytes(32).toString('hex');
        await sessions.insertOne({
            _id: digest(token),
            portal,
            user_id: user.id,
            expires: new Date(Date.now() + lifetime),
        });
        if (req.cookies[name])
            await sessions.deleteOne({
                _id: digest(req.cookies[name]),
                portal,
            });
        res.cookie(name, token, { ...options, maxAge: lifetime }).json(user);
    }
    router.post('/register', limiter, async (req, res) => {
        const { email, password } = credentials.parse(req.body);
        let profile;
        if (portal === 'crop') {
            profile = {
                role: z.enum(['farmer', 'store_owner']).parse(req.body.role),
            };
        } else {
            profile = storeProfile.parse(req.body);
            if (profile.account_type === 'business')
                required(profile.business_type, 'Select a business type', 400);
            else profile.business_type = null;
            profile.role =
                profile.business_type === 'tractor' ? 'lister' : 'renter';
        }
        const user = record({ portal, email, ...profile });
        const salt = randomBytes(16).toString('hex');
        const hash = (await derive(password, salt, 64)).toString('hex');
        await req.db.collection('users').insertOne({ ...user, salt, hash });
        await issue(req, res.status(201), user);
    });
    router.post('/login', limiter, async (req, res) => {
        const { email, password } = credentials.parse(req.body);
        const account = await req.db
            .collection('users')
            .findOne({ portal, email });
        const candidate = await derive(
            password,
            account?.salt || 'missing',
            64
        );
        required(
            account &&
                timingSafeEqual(candidate, Buffer.from(account.hash, 'hex')),
            'Invalid email or password',
            401
        );
        const { _id, salt, hash, ...user } = account;
        await issue(req, res, user);
    });
    router.post('/logout', async (req, res) => {
        if (req.cookies[name])
            await req.db
                .collection('sessions')
                .deleteOne({ _id: digest(req.cookies[name]), portal });
        res.clearCookie(name, options).json({ success: true });
    });
    router.use(async (req, res, next) => {
        const token = required(req.cookies[name], 'Please log in', 401);
        const session = await req.db
            .collection('sessions')
            .findOne({
                _id: digest(token),
                portal,
                expires: { $gt: new Date() },
            });
        required(session, 'Session expired', 401);
        req.user = required(
            await req.db
                .collection('users')
                .findOne(
                    { id: session.user_id, portal },
                    { projection: { _id: 0, salt: 0, hash: 0 } }
                ),
            'Please log in',
            401
        );
        next();
    });
    router.get('/me', (req, res) => res.json(req.user));
    return router;
}
export const allow = (role) => (req, res, next) => {
    required(
        (req.user.business_type || req.user.role) === role,
        'Access denied',
        403
    );
    next();
};
