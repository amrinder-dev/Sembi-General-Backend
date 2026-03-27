import prisma from '../../config/prisma';

export const getAllProducts = async (filters: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
    includeInactive?: boolean;
}) => {
    const where: Record<string, unknown> = {};
    if (!filters.includeInactive) where.isActive = true;
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.search) where.name = { contains: filters.search, mode: 'insensitive' };

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: { category: true, inventory: true },
            orderBy: { name: 'asc' },
            skip,
            take: limit,
        }),
        prisma.product.count({ where }),
    ]);

    return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getProductById = async (id: string) => {
    return prisma.product.findUnique({
        where: { id },
        include: { category: true, inventory: true },
    });
};

export const createProduct = async (data: {
    name: string;
    description?: string;
    categoryId: string;
    price: number;
    imageUrl?: string;
    stockQuantity: number;
    lowStockThreshold: number;
    isActive?: boolean;
}) => {
    const { stockQuantity, lowStockThreshold, ...productData } = data;
    return prisma.product.create({
        data: {
            ...productData,
            inventory: {
                create: { quantity: stockQuantity, lowStockThreshold },
            },
        },
        include: { inventory: true, category: true },
    });
};

export const updateProduct = async (id: string, data: Partial<{
    name: string; description: string; categoryId: string; price: number;
    imageUrl: string; isActive: boolean;
}>) => {
    return prisma.product.update({ where: { id }, data, include: { inventory: true, category: true } });
};

export const deleteProduct = async (id: string) => {
    return prisma.product.delete({ where: { id } });
};

export const updateInventory = async (id: string, quantity: number, lowStockThreshold?: number) => {
    return prisma.inventory.update({
        where: { productId: id },
        data: { quantity, ...(lowStockThreshold !== undefined && { lowStockThreshold }) },
    });
};
