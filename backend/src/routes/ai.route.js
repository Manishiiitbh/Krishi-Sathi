import { Router } from 'express';
import { getFarmingAdvice } from '../controllers/advisor.controller.js';
import { getMspRate } from '../controllers/msp.controller.js';

const router = Router();

router.post('/advice', getFarmingAdvice);
router.post('/msp-rate', getMspRate);

export default router;
