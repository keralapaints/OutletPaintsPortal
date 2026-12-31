import { Router } from 'express';
import { protect, requireRole } from './middleware/auth.js';
import authRoutes from './modules/auth/auth.routes.js';
import entryRoutes from './modules/entries/entry.routes.js';
import outletRoutes from './modules/outlets/outlet.routes.js';
import productRoutes from './modules/products/product.routes.js';
import reportRoutes from './modules/reports/report.routes.js';
import settingRoutes from './modules/settings/setting.routes.js';
import targetRoutes from './modules/targets/target.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.use('/auth', authRoutes);

// Everything below needs a signed-in administrator.
router.use(protect, requireRole('admin'));
router.use('/outlets', outletRoutes);
router.use('/products', productRoutes);
router.use('/entries', entryRoutes);
router.use('/targets', targetRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingRoutes);

export default router;
