import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/response';

export const errorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    console.error('[Error]', err.message, err.stack);
    errorResponse(res, err.message || 'Internal Server Error', 500);
};

export const notFound = (_req: Request, res: Response): void => {
    errorResponse(res, 'Route not found', 404);
};
