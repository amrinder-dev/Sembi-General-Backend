import bcrypt from 'bcryptjs';
import prisma from '../../config/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';

export const registerUser = async (data: {
    name: string;
    email?: string;
    mobile?: string;
    password: string;
}) => {
    // Check if email/mobile already exists
    if (data.email) {
        const existing = await prisma.user.findUnique({ where: { email: data.email } });
        if (existing) throw new Error('Email already registered');
    }
    if (data.mobile) {
        const existing = await prisma.user.findUnique({ where: { mobile: data.mobile } });
        if (existing) throw new Error('Mobile number already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
        data: { name: data.name, email: data.email, mobile: data.mobile, passwordHash },
        select: { id: true, name: true, email: true, mobile: true, role: true, createdAt: true },
    });

    return user;
};

export const loginUser = async (identifier: string, password: string) => {
    // Find by email or mobile
    const user = await prisma.user.findFirst({
        where: {
            OR: [{ email: identifier }, { mobile: identifier }],
        },
    });

    if (!user) throw new Error('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) throw new Error('Invalid credentials');

    const payload = { userId: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Store refresh token in DB
    await prisma.refreshToken.create({
        data: {
            token: refreshToken,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
        },
    };
};

export const refreshTokens = async (token: string) => {
    const payload = verifyRefreshToken(token);
    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.expiresAt < new Date()) throw new Error('Invalid refresh token');

    // Rotate token
    await prisma.refreshToken.delete({ where: { token } });

    const newPayload = { userId: payload.userId, role: payload.role };
    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    await prisma.refreshToken.create({
        data: {
            token: newRefreshToken,
            userId: payload.userId,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logoutUser = async (token: string) => {
    await prisma.refreshToken.deleteMany({ where: { token } });
};
