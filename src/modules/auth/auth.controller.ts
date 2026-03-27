import { Request, Response } from 'express';
import * as authService from './auth.service';
import { successResponse, errorResponse } from '../../utils/response';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await authService.registerUser(req.body);
        successResponse(res, user, 'User registered successfully', 201);
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { identifier, password } = req.body;
        const result = await authService.loginUser(identifier, password);
        successResponse(res, result, 'Login successful');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 401);
    }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
        const { refreshToken } = req.body;
        const tokens = await authService.refreshTokens(refreshToken);
        successResponse(res, tokens, 'Tokens refreshed');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 401);
    }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        const { refreshToken } = req.body;
        await authService.logoutUser(refreshToken);
        successResponse(res, null, 'Logged out successfully');
    } catch (error: unknown) {
        errorResponse(res, (error as Error).message, 400);
    }
};
