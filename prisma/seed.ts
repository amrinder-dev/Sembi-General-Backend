import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminHash = await bcrypt.hash('Admin@1234', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@sembistore.com' },
        update: {},
        create: {
            name: 'Sembi Store Admin',
            email: 'admin@sembistore.com',
            passwordHash: adminHash,
            role: 'ADMIN',
        },
    });
    console.log('✅ Admin created:', admin.email);

    // Create categories
    const categories = [
        { name: 'Fruits & Vegetables', slug: 'fruits-vegetables', sortOrder: 1, imageUrl: 'https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=200' },
        { name: 'Dairy & Eggs', slug: 'dairy-eggs', sortOrder: 2, imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200' },
        { name: 'Grains & Pulses', slug: 'grains-pulses', sortOrder: 3, imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=200' },
        { name: 'Snacks & Beverages', slug: 'snacks-beverages', sortOrder: 4, imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200' },
        { name: 'Bakery', slug: 'bakery', sortOrder: 5, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200' },
        { name: 'Frozen Foods', slug: 'frozen-foods', sortOrder: 6, imageUrl: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=200' },
        { name: 'Personal Care', slug: 'personal-care', sortOrder: 7, imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=200' },
        { name: 'Household', slug: 'household', sortOrder: 8, imageUrl: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=200' },
        { name: 'Fast Food', slug: 'fast-food', sortOrder: 9, imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200' },
        { name: 'Cold Drinks', slug: 'cold-drinks', sortOrder: 10, imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=200' },
    ];

    const createdCategories: Record<string, string> = {};
    for (const cat of categories) {
        const created = await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
        createdCategories[cat.slug] = created.id;
    }
    console.log('✅ Categories seeded');

    // Seed Products
    const products = [
        // Fruits & Vegetables
        { name: 'Fresh Tomatoes', categorySlug: 'fruits-vegetables', price: 30, stock: 100 },
        { name: 'Organic Spinach', categorySlug: 'fruits-vegetables', price: 25, stock: 50 },
        { name: 'Red Apples (1kg)', categorySlug: 'fruits-vegetables', price: 120, stock: 80 },
        { name: 'Potatoes (1kg)', categorySlug: 'fruits-vegetables', price: 20, stock: 200 },
        { name: 'Onions (1kg)', categorySlug: 'fruits-vegetables', price: 35, stock: 150 },
        // Dairy & Eggs
        { name: 'Full Cream Milk (1L)', categorySlug: 'dairy-eggs', price: 60, stock: 120 },
        { name: 'Paneer (200g)', categorySlug: 'dairy-eggs', price: 80, stock: 60 },
        { name: 'Eggs (12 pcs)', categorySlug: 'dairy-eggs', price: 90, stock: 100 },
        { name: 'Amul Butter (100g)', categorySlug: 'dairy-eggs', price: 55, stock: 80 },
        { name: 'Curd (500g)', categorySlug: 'dairy-eggs', price: 45, stock: 70 },
        // Grains & Pulses
        { name: 'Basmati Rice (1kg)', categorySlug: 'grains-pulses', price: 85, stock: 200 },
        { name: 'Toor Dal (500g)', categorySlug: 'grains-pulses', price: 75, stock: 150 },
        { name: 'Wheat Flour (1kg)', categorySlug: 'grains-pulses', price: 40, stock: 300 },
        // Fast Food
        { name: 'Veg Burger', categorySlug: 'fast-food', price: 80, stock: 50 },
        { name: 'Chicken Wrap', categorySlug: 'fast-food', price: 120, stock: 40 },
        { name: 'French Fries (Regular)', categorySlug: 'fast-food', price: 60, stock: 60 },
        { name: 'Margherita Pizza (6-inch)', categorySlug: 'fast-food', price: 150, stock: 30 },
        { name: 'Paneer Tikka Wrap', categorySlug: 'fast-food', price: 100, stock: 35 },
        // Snacks
        { name: 'Lays Classic Chips', categorySlug: 'snacks-beverages', price: 20, stock: 200 },
        { name: 'Kurkure Masala Munch', categorySlug: 'snacks-beverages', price: 20, stock: 200 },
        { name: 'Tata Tea Premium (250g)', categorySlug: 'snacks-beverages', price: 110, stock: 100 },
        // Cold Drinks
        { name: 'Coca-Cola (750ml)', categorySlug: 'cold-drinks', price: 40, stock: 150 },
        { name: 'Sprite (750ml)', categorySlug: 'cold-drinks', price: 40, stock: 150 },
        { name: 'Frooti Mango (200ml)', categorySlug: 'cold-drinks', price: 15, stock: 200 },
        // Bakery
        { name: 'Whole Wheat Bread', categorySlug: 'bakery', price: 45, stock: 80 },
        { name: 'Pav (6 pcs)', categorySlug: 'bakery', price: 25, stock: 100 },
    ];

    for (const p of products) {
        const categoryId = createdCategories[p.categorySlug];
        if (!categoryId) continue;
        const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const exists = await prisma.product.findFirst({ where: { name: p.name, categoryId } });
        if (!exists) {
            await prisma.product.create({
                data: {
                    name: p.name,
                    categoryId,
                    price: p.price,
                    inventory: { create: { quantity: p.stock, lowStockThreshold: 10 } },
                },
            });
        }
    }

    console.log('✅ Products seeded');
    console.log('🎉 Database seeded successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
