import express from 'express';
import cors from 'cors';
import aiRoutes from './routes/ai.route.js';
import chatRoutes from './routes/chat.route.js';

const app = express();

app.use(cors());
app.use(express.json());

// ─── Primary API routes (v1) ───────────────────────────────
app.use('/api/v1', aiRoutes);    // /api/v1/advice, /api/v1/disease-detect, /api/v1/book-machine, /api/v1/msp-rate
app.use('/api/v1', chatRoutes);  // /api/v1/chat

// ─── Backward-compatible legacy routes ─────────────────────
// These exist so old frontend code still works during migration
// Maps: /api/chat → same handler as /api/v1/chat
app.use('/api', chatRoutes);

// Legacy aliases for Emai-sms_weather-advice endpoints
// /api/farming-advice → /api/v1/advice
// /api/send-booking-email → /api/v1/book-machine
import { getFarmingAdvice } from './controllers/advisor.controller.js';
import { sendBookingNotifications } from './controllers/booking.controller.js';
app.post('/api/farming-advice', getFarmingAdvice);
app.post('/api/send-booking-email', sendBookingNotifications);

export { app };
