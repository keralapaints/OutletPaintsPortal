import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import * as controller from './auth.controller.js';
import { changePasswordSchema, loginSchema } from './auth.validation.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Wait 15 minutes and try again.' },
});

const router = Router();

router.post('/login', loginLimiter, validate(loginSchema), controller.login);
router.get('/me', protect, controller.me);
router.put('/password', protect, validate(changePasswordSchema), controller.changePassword);

export default router;
