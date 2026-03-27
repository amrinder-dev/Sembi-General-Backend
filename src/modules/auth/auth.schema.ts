import { z } from 'zod';

export const registerSchema = z
    .object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email('Invalid email').optional(),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Invalid mobile number').optional(),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    })
    .refine((data) => data.email || data.mobile, {
        message: 'Either email or mobile is required',
        path: ['email'],
    });

export const loginSchema = z.object({
    identifier: z.string().min(1, 'Email or mobile is required'),
    password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});
