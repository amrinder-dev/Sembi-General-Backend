import prisma from '../../config/prisma';

function generateSlug(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const getAllCategories = async () => {
    return prisma.category.findMany({
        where: { isActive: true, parentId: null },
        include: { children: { where: { isActive: true } } },
        orderBy: { sortOrder: 'asc' },
    });
};

export const getCategoryWithProducts = async (categoryId: string) => {
    return prisma.category.findUnique({
        where: { id: categoryId },
        include: {
            products: {
                where: { isActive: true },
                include: { inventory: true },
                orderBy: { name: 'asc' },
            },
        },
    });
};

export const createCategory = async (data: {
    name: string;
    imageUrl?: string;
    parentId?: string;
    sortOrder?: number;
    isActive?: boolean;
}) => {
    const slug = generateSlug(data.name);
    return prisma.category.create({ data: { ...data, slug } });
};

export const updateCategory = async (id: string, data: Partial<{
    name: string; imageUrl: string; parentId: string; sortOrder: number; isActive: boolean;
}>) => {
    const updateData: Record<string, unknown> = { ...data };
    if (data.name) updateData.slug = generateSlug(data.name);
    return prisma.category.update({ where: { id }, data: updateData });
};

export const deleteCategory = async (id: string) => {
    return prisma.category.delete({ where: { id } });
};
