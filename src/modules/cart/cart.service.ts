import prisma from '../../config/prisma';

export const getCart = async (userId: string) => {
    return prisma.cart.findUnique({
        where: { userId },
        include: {
            cartItems: {
                include: { product: { include: { inventory: true } } },
            },
        },
    });
};

export const addToCart = async (userId: string, productId: string, quantity: number) => {
    // Ensure cart exists
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
        cart = await prisma.cart.create({ data: { userId } });
    }

    // Upsert cart item
    const existing = await prisma.cartItem.findUnique({
        where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existing) {
        return prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + quantity },
            include: { product: { include: { inventory: true } } },
        });
    }

    return prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
        include: { product: { include: { inventory: true } } },
    });
};

export const updateCartItem = async (cartItemId: string, userId: string, quantity: number) => {
    const item = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
        include: { cart: true },
    });
    if (!item || item.cart.userId !== userId) throw new Error('Cart item not found');

    if (quantity <= 0) {
        return prisma.cartItem.delete({ where: { id: cartItemId } });
    }
    return prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
};

export const removeFromCart = async (cartItemId: string, userId: string) => {
    const item = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
        include: { cart: true },
    });
    if (!item || item.cart.userId !== userId) throw new Error('Cart item not found');
    return prisma.cartItem.delete({ where: { id: cartItemId } });
};

export const clearCart = async (userId: string) => {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) return;
    return prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};
