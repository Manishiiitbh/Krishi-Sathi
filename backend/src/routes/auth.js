import { sendCode, verifyCode } from '../email-code.js';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { z } from 'zod';
import { atomic, record, required } from '../database.js';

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
const profileChanges = storeProfile
    .pick({ full_name: true, phone: true })
    .extend({
        email: credentials.shape.email,
        current_password: credentials.shape.password.optional(),
        photo: z
            .string()
            .max(90000)
            .regex(
                /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/,
                'Choose a JPEG profile photo'
            )
            .nullable()
            .optional(),
    })
    .strict();
const passwordChanges = z
    .object({
        current_password: credentials.shape.password,
        new_password: credentials.shape.password,
    })
    .strict();

async function verifyCurrentPassword(req, password) {
    const account = await req.db
        .collection('users')
        .findOne(
            { id: req.user.id, portal: 'store' },
            { projection: { salt: 1, hash: 1 } }
        );
    required(password && account, 'Enter your current password', 400);
    const candidate = await derive(password, account.salt, 64);
    required(
        timingSafeEqual(candidate, Buffer.from(account.hash, 'hex')),
        'Current password is incorrect',
        403
    );
    return account.hash;
}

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
    const mailLimit = rateLimit({
        windowMs: 60000,
        limit: 10,
        message: { message: 'Too many email requests. Please wait a minute.' },
    });
    const codeLimit = rateLimit({
        windowMs: 60000,
        limit: 25,
        message: { message: 'Too many code attempts. Please wait a minute.' },
    });
    router.post('/register', mailLimit, async (req, res) => {
        const { email, password } = credentials.parse(req.body);
        let profile;
        if (portal === 'crop') {
            profile = {
                role: z
                    .literal('store_owner')
                    .default('store_owner')
                    .parse(req.body.role),
            };
        } else {
            profile = storeProfile.parse(req.body);
            if (profile.account_type === 'business')
                required(profile.business_type, 'Select a business type', 400);
            else profile.business_type = null;
            profile.role =
                profile.business_type === 'tractor' ? 'lister' : 'renter';
        }
        const existing = await req.db
            .collection('users')
            .findOne({ portal, email }, { projection: { _id: 1 } });
        required(
            !existing,
            'This email already has an account. Sign in or reset your password.',
            409
        );
        const salt = randomBytes(16).toString('hex');
        const hash = (await derive(password, salt, 64)).toString('hex');
        await sendCode(req, res, portal, 'signup', email, {
            profile,
            salt,
            hash,
        });
    });
    router.post('/verify-registration', codeLimit, async (req, res) => {
        const email = credentials.shape.email.parse(req.body?.email);
        const user = await verifyCode(
            req,
            portal,
            'signup',
            email,
            async ({ profile, salt, hash }, session) => {
                const user = record({
                    portal,
                    email,
                    ...profile,
                    email_verified_at: new Date(),
                });
                await req.db
                    .collection('users')
                    .insertOne({ ...user, salt, hash }, { session });
                return user;
            }
        );
        await issue(req, res.status(201), user);
    });
    router.post('/forgot-password', mailLimit, async (req, res) => {
        const email = credentials.shape.email.parse(req.body?.email);
        const account = await req.db
            .collection('users')
            .findOne(
                {
                    portal,
                    email,
                    ...(portal === 'crop' && { role: 'store_owner' }),
                },
                { projection: { _id: 0, id: 1, salt: 1 } }
            );
        await sendCode(req, res, portal, 'reset', email, account);
    });
    router.post('/reset-password', codeLimit, async (req, res) => {
        const { email, password } = credentials.parse(req.body);
        const salt = randomBytes(16).toString('hex');
        const hash = (await derive(password, salt, 64)).toString('hex');
        await verifyCode(
            req,
            portal,
            'reset',
            email,
            async (account, session) => {
                const updated = await req.db
                    .collection('users')
                    .updateOne(
                        { portal, email, id: account.id, salt: account.salt },
                        { $set: { salt, hash, email_verified_at: new Date() } },
                        { session }
                    );
                required(
                    updated.matchedCount,
                    'Account details changed. Request a new code.',
                    409
                );
                await req.db
                    .collection('sessions')
                    .deleteMany({ portal, user_id: account.id }, { session });
            }
        );
        res.clearCookie(name, options).json({ success: true });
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
        if (portal === 'crop')
            required(
                account.role === 'store_owner',
                'Use your Krishi Sathi farmer account to sell crops.',
                403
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
        const session = await req.db.collection('sessions').findOne({
            _id: digest(token),
            portal,
            expires: { $gt: new Date() },
        });
        required(session, 'Session expired', 401);
        req.user = required(
            await req.db.collection('users').findOne(
                {
                    id: session.user_id,
                    portal,
                    ...(portal === 'crop' && { role: 'store_owner' }),
                },
                { projection: { _id: 0, salt: 0, hash: 0 } }
            ),
            'Please log in',
            401
        );
        next();
    });
    router.get('/me', (req, res) => res.json(req.user));
    if (portal === 'store') {
        const settingsLimit = rateLimit({
            windowMs: 60000,
            limit: 12,
            keyGenerator: (req) => req.user.id,
            message: { message: 'Too many changes. Try again in a minute.' },
        });
        router.patch('/profile', settingsLimit, async (req, res) => {
            const { current_password, ...changes } = profileChanges.parse(
                req.body
            );
            const filter = { id: req.user.id, portal, email: req.user.email };
            if (changes.email !== req.user.email) {
                changes.email_verified_at = null;
                filter.hash = await verifyCurrentPassword(
                    req,
                    current_password
                );
            }
            const updated = await req.db.collection('users').findOneAndUpdate(
                filter,
                { $set: changes },
                {
                    returnDocument: 'after',
                    projection: { _id: 0, hash: 0, salt: 0 },
                }
            );
            res.json(
                required(updated, 'Account changed. Reload and try again.', 409)
            );
        });

        router.patch('/password', settingsLimit, async (req, res) => {
            const { current_password, new_password } = passwordChanges.parse(
                req.body
            );
            const previous = await verifyCurrentPassword(req, current_password);
            required(
                current_password !== new_password,
                'Choose a different password',
                400
            );
            const salt = randomBytes(16).toString('hex');
            const hash = (await derive(new_password, salt, 64)).toString('hex');
            await atomic(req.db, async (session) => {
                const updated = await req.db
                    .collection('users')
                    .updateOne(
                        { id: req.user.id, portal, hash: previous },
                        { $set: { salt, hash } },
                        { session }
                    );
                required(
                    updated.matchedCount,
                    'Password changed. Sign in again.',
                    409
                );
                await req.db.collection('sessions').deleteMany(
                    {
                        portal,
                        user_id: req.user.id,
                        _id: { $ne: digest(req.cookies[name]) },
                    },
                    { session }
                );
            });
            res.json({ success: true });
        });
    }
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
