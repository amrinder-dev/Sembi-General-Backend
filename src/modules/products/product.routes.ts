import { Router } from 'express';
import * as productController from './product.controller';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { createProductSchema, updateProductSchema, updateInventorySchema } from './product.schema';

const router = Router();

router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.post('/', authenticate, authorizeAdmin, validate(createProductSchema), productController.create);
router.put('/:id', authenticate, authorizeAdmin, validate(updateProductSchema), productController.update);
router.delete('/:id', authenticate, authorizeAdmin, productController.remove);
router.patch('/:id/inventory', authenticate, authorizeAdmin, validate(updateInventorySchema), productController.updateInventory);

export default router;
