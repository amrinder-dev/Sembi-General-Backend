import { Request, Response } from 'express';
import * as productService from './product.service';
import { successResponse, errorResponse } from '../../utils/response';

export const getAll = async (req: Request, res: Response): Promise<void> => {
    const { categoryId, search, page, limit, includeInactive } = req.query;
    const result = await productService.getAllProducts({
        categoryId: categoryId as string,
        search: search as string,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 100,
        includeInactive: includeInactive === 'true',
    });
    successResponse(res, result);
};

export const getById = async (req: Request, res: Response): Promise<void> => {
    const product = await productService.getProductById(req.params.id as string);
    if (!product) { errorResponse(res, 'Product not found', 404); return; }
    successResponse(res, product);
};

export const create = async (req: Request, res: Response): Promise<void> => {
    try {
        const product = await productService.createProduct(req.body);
        successResponse(res, product, 'Product created', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const update = async (req: Request, res: Response): Promise<void> => {
    try {
        const product = await productService.updateProduct(req.params.id as string, req.body);
        successResponse(res, product, 'Product updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
    try {
        await productService.deleteProduct(req.params.id as string);
        successResponse(res, null, 'Product deleted');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const updateInventory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { quantity, lowStockThreshold } = req.body;
        const inventory = await productService.updateInventory(req.params.id as string, quantity, lowStockThreshold);
        successResponse(res, inventory, 'Inventory updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};
