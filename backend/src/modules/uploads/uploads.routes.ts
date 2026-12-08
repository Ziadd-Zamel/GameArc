import { type RequestHandler, Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { doc } from '../../docs/openapi';
import { authenticate, authorize } from '../../middlewares/auth';
import { ApiError } from '../../utils/api-error';
import { MAX_IMAGE_BYTES, UPLOAD_FOLDERS, saveImage, uploadUrl } from './uploads.service';

const router = Router();
const tag = 'Uploads';

const folderParams = z.object({ folder: z.enum(UPLOAD_FOLDERS) });

// In memory: the file is checked before anything touches the disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0, parts: 2 },
});

/** One file in the "file" field. Multer's own errors (too big, wrong field) become 400s. */
const singleImage: RequestHandler = (req, res, next) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      next(
        ApiError.badRequest(
          err.code === 'LIMIT_FILE_SIZE'
            ? `The image must be ${MAX_IMAGE_BYTES / 1024 / 1024} MB or smaller`
            : err.message,
        ),
      );
      return;
    }
    next(err as Error | undefined);
  });
};

router.use(authenticate);

doc({
  method: 'post',
  path: '/uploads/images/{folder}',
  tag,
  summary: 'Upload an image (multipart, field "file": JPEG, PNG or WebP, 2 MB max). Returns its path and URL',
  auth: true,
  params: folderParams,
  status: 201,
});
router.post('/images/:folder', authorize('catalog:write'), singleImage, async (req, res) => {
  const { folder } = folderParams.parse(req.params);
  if (!req.file) throw ApiError.badRequest('Attach the image in the "file" field');
  const storedPath = await saveImage(folder, req.file.buffer);
  res.status(201).json({ path: storedPath, url: uploadUrl(storedPath) });
});

export default router;
