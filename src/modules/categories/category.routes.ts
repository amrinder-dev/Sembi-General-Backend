import { Router } from 'express';
import * as categoryController from './category.controller';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { createCategorySchema, updateCategorySchema } from './category.schema';

const router = Router();

router.get('/', categoryController.getAll);
router.get('/:id/products', categoryController.getCategoryProducts);
router.post('/', authenticate, authorizeAdmin, validate(createCategorySchema), categoryController.create);
router.put('/:id', authenticate, authorizeAdmin, validate(updateCategorySchema), categoryController.update);
router.delete('/:id', authenticate, authorizeAdmin, categoryController.remove);

export default router;
