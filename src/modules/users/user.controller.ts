import { Response } from 'express';
import * as userService from './user.service';
import { successResponse, errorResponse } from '../../utils/response';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    const user = await userService.getProfile(req.user!.userId);
    successResponse(res, user);
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = await userService.updateProfile(req.user!.userId, req.body);
        successResponse(res, user, 'Profile updated');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const getAddresses = async (req: AuthRequest, res: Response): Promise<void> => {
    const addresses = await userService.getAddresses(req.user!.userId);
    successResponse(res, addresses);
};

export const addAddress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const address = await userService.addAddress(req.user!.userId, req.body);
        successResponse(res, address, 'Address added', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const deleteAddress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        await userService.deleteAddress(req.params.id as string, req.user!.userId);
        successResponse(res, null, 'Address deleted');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};
