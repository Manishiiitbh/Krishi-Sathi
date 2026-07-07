import { Router } from 'express';
import { getFarmingAdvice } from '../controllers/advisor.controller.js';
import { upload } from '../middlewares/multer.middleware.js';
import { detectDisease } from '../controllers/disease.controller.js';
import { sendBookingNotifications } from '../controllers/booking.controller.js';
import { getMspRate } from '../controllers/msp.controller.js';

const router = Router();

router.post('/advice', getFarmingAdvice);
router.post('/disease-detect', upload.single('image'), detectDisease);
router.post('/book-machine', sendBookingNotifications);
router.post('/msp-rate', getMspRate);

export default router;