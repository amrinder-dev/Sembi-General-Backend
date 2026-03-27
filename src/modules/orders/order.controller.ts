import { Response } from 'express';
import * as orderService from './order.service';
import { successResponse, errorResponse } from '../../utils/response';
import { AuthRequest } from '../../middleware/auth.middleware';

export const placeOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { addressId, notes } = req.body;
        if (!addressId) { errorResponse(res, 'Address is required', 400); return; }
        const order = await orderService.placeOrder(req.user!.userId, addressId, notes);
        successResponse(res, order, 'Order placed successfully', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const getUserOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    const orders = await orderService.getUserOrders(req.user!.userId);
    successResponse(res, orders);
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
    const order = await orderService.getOrderById(req.params.id as string, req.user!.userId);
    if (!order) { errorResponse(res, 'Order not found', 404); return; }
    successResponse(res, order);
};

export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    const { status, page, limit } = req.query;
    const result = await orderService.getAllOrders(status as string, Number(page) || 1, Number(limit) || 20);
    successResponse(res, result);
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { status } = req.body;
        const order = await orderService.updateOrderStatus(req.params.id as string, status);
        successResponse(res, order, 'Order status updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};
