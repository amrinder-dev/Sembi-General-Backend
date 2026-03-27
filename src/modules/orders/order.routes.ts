import { Router } from 'express';
import * as orderController from './order.controller';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// Admin routes (must be before /:id to avoid matching "admin" as id)
router.get('/admin/all', authorizeAdmin, orderController.getAllOrders);
router.patch('/admin/:id/status', authorizeAdmin, orderController.updateOrderStatus);

// User routes
router.post('/', orderController.placeOrder);
router.get('/', orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);

export default router;
