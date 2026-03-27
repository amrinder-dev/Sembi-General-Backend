import { Response } from 'express';
import * as adminService from './admin.service';
import { successResponse, errorResponse } from '../../utils/response';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getDashboard = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const stats = await adminService.getDashboardStats();
        successResponse(res, stats);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 500);
    }
};

export const getLowStock = async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
        const items = await adminService.getLowStockProducts();
        successResponse(res, items);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 500);
    }
};
