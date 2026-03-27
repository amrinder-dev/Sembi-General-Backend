import { Request, Response } from 'express';
import * as cartService from './cart.service';
import { successResponse, errorResponse } from '../../utils/response';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getCart = async (req: AuthRequest, res: Response): Promise<void> => {
    const cart = await cartService.getCart(req.user!.userId);
    successResponse(res, cart || { cartItems: [] });
};

export const addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { productId, quantity = 1 } = req.body;
        const item = await cartService.addToCart(req.user!.userId, productId, quantity);
        successResponse(res, item, 'Added to cart', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const updateCartItem = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const result = await cartService.updateCartItem(req.params.itemId as string, req.user!.userId, req.body.quantity);
        successResponse(res, result, 'Cart item updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        await cartService.removeFromCart(req.params.itemId as string, req.user!.userId);
        successResponse(res, null, 'Item removed from cart');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
    await cartService.clearCart(req.user!.userId);
    successResponse(res, null, 'Cart cleared');
};
