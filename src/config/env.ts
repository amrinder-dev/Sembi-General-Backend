import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: Number(process.env.PORT) || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET || 'access_secret_fallback',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh_secret_fallback',
        accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
    admin: {
        email: process.env.ADMIN_EMAIL || 'admin@sembistore.com',
        password: process.env.ADMIN_PASSWORD || 'Admin@1234',
    },
};
