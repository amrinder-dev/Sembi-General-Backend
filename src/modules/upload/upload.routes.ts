import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { authenticate, authorizeAdmin } from '../../middleware/auth.middleware';
import { successResponse, errorResponse } from '../../utils/response';
import type { AuthRequest } from '../../middleware/auth.middleware';

interface UploadRequest extends AuthRequest {
    file?: Express.Multer.File;
}

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || '.jpg';
        const name = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`;
        cb(null, name);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (_req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/i;
        const ext = path.extname(file.originalname).slice(1);
        if (allowed.test(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only images (jpeg, jpg, png, gif, webp) are allowed'));
        }
    },
});

const router = Router();
router.use(authenticate, authorizeAdmin);

router.post('/image', upload.single('image'), (req: UploadRequest, res) => {
    try {
        if (!req.file) {
            errorResponse(res, 'No file uploaded', 400);
            return;
        }
        // Return path only - clients build full URL from their API base (works for admin, mobile, different hosts)
        const imageUrl = `/uploads/${req.file.filename}`;
        successResponse(res, { imageUrl, filename: req.file.filename }, 'Image uploaded', 201);
    } catch (err) {
        errorResponse(res, (err as Error).message, 500);
    }
});

export default router;
