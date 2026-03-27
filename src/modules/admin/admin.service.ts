import prisma from '../../config/prisma';

export const getDashboardStats = async () => {
    const [totalUsers, totalOrders, totalProducts, allInventory, recentOrders] = await Promise.all([
        prisma.user.count({ where: { role: 'USER' } }),
        prisma.order.count(),
        prisma.product.count({ where: { isActive: true } }),
        prisma.inventory.findMany({
            include: { product: { include: { category: true } } },
        }),
        prisma.order.findMany({
            take: 5,
            orderBy: { placedAt: 'desc' },
            include: {
                user: { select: { name: true, email: true, mobile: true } },
                orderItems: true,
            },
        }),
    ]);

    const lowStockItems = allInventory.filter((inv) => inv.quantity <= inv.lowStockThreshold);

    const revenueData = await prisma.order.aggregate({
        where: { status: 'DELIVERED' },
        _sum: { totalAmount: true },
    });

    const totalRevenue = Number(revenueData._sum.totalAmount ?? 0);

    return {
        usersCount: totalUsers,
        ordersCount: totalOrders,
        totalProducts,
        revenue: `₹${totalRevenue.toFixed(2)}`,
        lowStockCount: lowStockItems.length,
        lowStockItems,
        recentOrders,
    };
};

export const getLowStockProducts = async () => {
    const allInventory = await prisma.inventory.findMany({
        include: { product: { include: { category: true } } },
        orderBy: { quantity: 'asc' },
    });
    return allInventory.filter((inv) => inv.quantity <= inv.lowStockThreshold);
};
