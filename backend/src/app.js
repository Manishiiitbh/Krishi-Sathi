import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { record } from './database.js';
import { z, ZodError } from 'zod';
import aiRoutes from './routes/ai.route.js';
import chatRoutes from './routes/chat.route.js';
import { auth } from './routes/auth.js';
import store from './routes/store.js';
import rentals from './routes/rentals.js';
import crop from './routes/crop.js';
import home from './routes/home.js';
import { getFarmingAdvice } from './controllers/advisor.controller.js';
import { ApiError } from './utils/ApiError.js';

export const app = express();
app.disable('x-powered-by');
const origins = (
    process.env.FRONTEND_URL ||
    'http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173'
)
    .split(',')
    .map((s) => s.trim());
app.use((req, res, next) => {
    if (req.headers.origin && !origins.includes(req.headers.origin))
        return res.status(403).json({ message: 'Origin not allowed' });
    req.db = app.locals.db;
    res.set('Cache-Control', 'no-store');
    next();
});
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json(), cookieParser());
app.get('/', (_, res) => res.send('Krishi Sathi API'));
app.get('/api/v1/health', async (req, res) => {
    await req.db.command({ ping: 1 });
    res.json({ ok: true });
});
app.use('/api/v1/store', auth('store'), store, rentals);
app.use('/api/v1/store/crops', crop);
app.use('/api/v1/crop', auth('crop'), crop);
app.use('/api', rateLimit({ windowMs: 60000, limit: 40 }));
app.use('/api/v1/home', home);
app.post('/api/v1/contact', async (req, res) => {
    const field = z.string().trim().min(1).max(200);
    const data = z
        .object({
            name: field,
            email: z.string().email().max(254),
            phone: z.string().max(32).optional(),
            category: field,
            subject: field,
            message: z.string().trim().min(1).max(5000),
        })
        .parse(req.body);
    const ticket = record(data);
    await req.db.collection('contacts').insertOne(ticket);
    res.status(201).json({ id: ticket.id });
});
app.use('/api/v1', aiRoutes, chatRoutes);
app.use('/api', chatRoutes);
app.post('/api/farming-advice', getFarmingAdvice);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    let status = 500,
        message = 'Internal server error';
    if (err instanceof ZodError) {
        status = 400;
        const issue = err.issues[0];
        message = [issue.path.join('.'), issue.message]
            .filter(Boolean)
            .join(' — ');
    } else if (err.code === 11000) {
        status = 409;
        message = 'Record already exists';
    } else if (err instanceof ApiError) {
        status = err.statusCode;
        message = err.message;
    } else if (err.status >= 400 && err.status < 500) {
        status = err.status;
        message = 'Invalid request';
    } else console.error('Request failed', req.path, err.name, err.code);
    res.status(status).json({ success: false, message });
});
