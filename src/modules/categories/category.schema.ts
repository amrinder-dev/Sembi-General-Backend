import { z } from 'zod';

export const createCategorySchema = z.object({
    name: z.string().min(1, 'Category name is required'),
    imageUrl: z.string().url().optional(),
    parentId: z.string().uuid().optional(),
    sortOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();
