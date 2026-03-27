import { z } from 'zod';

export const createProductSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    description: z.string().optional(),
    categoryId: z.string().uuid('Invalid category ID'),
    price: z.number().positive('Price must be positive'),
    imageUrl: z.string().optional(), // URL or local path e.g. /uploads/xxx.jpg
    stockQuantity: z.number().int().min(0).default(0),
    lowStockThreshold: z.number().int().min(0).default(10),
    isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const updateInventorySchema = z.object({
    quantity: z.number().int().min(0, 'Quantity must be non-negative'),
    lowStockThreshold: z.number().int().min(0).optional(),
});
