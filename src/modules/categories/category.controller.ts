import { Request, Response } from 'express';
import * as categoryService from './category.service';
import { successResponse, errorResponse } from '../../utils/response';

export const getAll = async (_req: Request, res: Response): Promise<void> => {
    const categories = await categoryService.getAllCategories();
    successResponse(res, categories);
};

export const getCategoryProducts = async (req: Request, res: Response): Promise<void> => {
    const category = await categoryService.getCategoryWithProducts(req.params.id as string);
    if (!category) { errorResponse(res, 'Category not found', 404); return; }
    successResponse(res, category);
};

export const create = async (req: Request, res: Response): Promise<void> => {
    try {
        const category = await categoryService.createCategory(req.body);
        successResponse(res, category, 'Category created', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const update = async (req: Request, res: Response): Promise<void> => {
    try {
        const category = await categoryService.updateCategory(req.params.id as string, req.body);
        successResponse(res, category, 'Category updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
    try {
        await categoryService.deleteCategory(req.params.id as string);
        successResponse(res, null, 'Category deleted');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};
