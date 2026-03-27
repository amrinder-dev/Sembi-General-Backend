import { Router } from 'express';
import * as userController from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/me', userController.getProfile);
router.put('/me', userController.updateProfile);
router.get('/me/addresses', userController.getAddresses);
router.post('/me/addresses', userController.addAddress);
router.delete('/me/addresses/:id', userController.deleteAddress);

export default router;
