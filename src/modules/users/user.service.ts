import prisma from '../../config/prisma';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../../middleware/auth.middleware';

export const getProfile = async (userId: string) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, mobile: true, role: true, createdAt: true },
    });
};

export const updateProfile = async (userId: string, data: { name?: string; email?: string; mobile?: string }) => {
    return prisma.user.update({
        where: { id: userId },
        data,
        select: { id: true, name: true, email: true, mobile: true },
    });
};

export const getAddresses = async (userId: string) => {
    return prisma.address.findMany({ where: { userId }, orderBy: { isDefault: 'desc' } });
};

export const addAddress = async (userId: string, data: {
    label?: string; addressLine1: string; addressLine2?: string;
    city: string; state: string; pincode: string; isDefault?: boolean;
}) => {
    if (data.isDefault) {
        await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return prisma.address.create({ data: { userId, ...data } });
};

export const deleteAddress = async (addressId: string, userId: string) => {
    const address = await prisma.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== userId) throw new Error('Address not found');
    return prisma.address.delete({ where: { id: addressId } });
};
