import { Router } from 'express';
import * as adminController from './admin.controller';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/inventory/low-stock', adminController.getLowStock);

export default router;
