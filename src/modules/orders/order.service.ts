import prisma from '../../config/prisma';
import { Decimal } from '@prisma/client/runtime/library';

export const placeOrder = async (userId: string, addressId: string, notes?: string) => {
    // Get user's cart with items
    const cart = await prisma.cart.findUnique({
        where: { userId },
        include: { cartItems: { include: { product: { include: { inventory: true } } } } },
    });

    if (!cart || cart.cartItems.length === 0) throw new Error('Cart is empty');

    // Use a transaction for atomic inventory update
    return await prisma.$transaction(async (tx) => {
        let totalAmount = new Decimal(0);
        const orderItemsData = [];

        for (const item of cart.cartItems) {
            const inventory = item.product.inventory;
            if (!inventory || inventory.quantity < item.quantity) {
                throw new Error(`Insufficient stock for "${item.product.name}". Available: ${inventory?.quantity ?? 0}`);
            }
            totalAmount = totalAmount.add(item.product.price.mul(item.quantity));
            orderItemsData.push({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.product.price,
            });
        }

        // Create the order
        const order = await tx.order.create({
            data: {
                userId,
                addressId,
                totalAmount,
                notes,
                orderItems: { create: orderItemsData },
            },
            include: { orderItems: { include: { product: true } }, address: true },
        });

        // Decrement inventory for each product
        for (const item of cart.cartItems) {
            await tx.inventory.update({
                where: { productId: item.productId },
                data: { quantity: { decrement: item.quantity } },
            });
        }

        // Clear the cart
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

        return order;
    });
};

export const getUserOrders = async (userId: string) => {
    return prisma.order.findMany({
        where: { userId },
        include: {
            orderItems: { include: { product: true } },
            address: true,
        },
        orderBy: { placedAt: 'desc' },
    });
};

export const getOrderById = async (orderId: string, userId: string, isAdmin = false) => {
    return prisma.order.findFirst({
        where: { id: orderId, ...(isAdmin ? {} : { userId }) },
        include: {
            orderItems: { include: { product: true } },
            address: true,
            user: { select: { id: true, name: true, email: true, mobile: true } },
        },
    });
};

export const getAllOrders = async (status?: string, page = 1, limit = 20) => {
    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
        prisma.order.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, mobile: true } },
                orderItems: { include: { product: true } },
                address: true,
            },
            orderBy: { placedAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.order.count({ where }),
    ]);

    return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const updateOrderStatus = async (orderId: string, status: string) => {
    return prisma.order.update({
        where: { id: orderId },
        data: { status: status as never },
    });
};
