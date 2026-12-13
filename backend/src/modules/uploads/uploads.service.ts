import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env, publicUrl, useR2 } from '../../config/env';
import { logger } from '../../lib/logger';
import { deleteObject, putObject } from '../../lib/r2';
import { ApiError } from '../../utils/api-error';

/**
 * Every stored path looks like /uploads/<folder>/<uuid>.<ext>, wherever the file lives. With Cloudflare R2 set up
 * the file is the bucket object <folder>/<uuid>.<ext>; without it (development) it is on disk under UPLOAD_ROOT,
 * served by app.ts under UPLOAD_URL_PREFIX.
 */
export const UPLOAD_ROOT = path.resolve(env.UPLOAD_DIR);
export const UPLOAD_URL_PREFIX = '/uploads';

/** Folders an upload may go to. Each module that takes images gets its own. */
export const UPLOAD_FOLDERS = ['categories', 'products', 'slides', 'pages', 'avatars'] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type ImageType = { ext: 'jpg' | 'png' | 'webp' };

const CONTENT_TYPES: Record<ImageType['ext'], string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/**
 * The image type from the file's first bytes. The name and the browser's content type are never trusted:
 * anything that isn't really a JPEG, PNG or WebP (an SVG with scripts, an HTML page…) is refused.
 */
function detectImage(bytes: Buffer): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: 'jpg' };
  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { ext: 'png' };
  }
  if (
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { ext: 'webp' };
  }
  return null;
}

/** Saves an uploaded image under a random name and returns its path, e.g. /uploads/categories/<uuid>.webp */
export async function saveImage(folder: UploadFolder, bytes: Buffer): Promise<string> {
  const type = detectImage(bytes);
  if (!type) throw ApiError.badRequest('Only JPEG, PNG or WebP images can be uploaded');

  const name = `${randomUUID()}.${type.ext}`;
  if (useR2) {
    try {
      await putObject(bucketKey(`${UPLOAD_URL_PREFIX}/${folder}/${name}`), bytes, CONTENT_TYPES[type.ext]);
    } catch (err) {
      logger.error({ err, folder }, 'Image upload to R2 failed');
      throw new ApiError(502, "The image couldn't be stored. Try again.");
    }
  } else {
    const dir = path.join(UPLOAD_ROOT, folder);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), bytes, { flag: 'wx' });
  }
  return `${UPLOAD_URL_PREFIX}/${folder}/${name}`;
}

const UPLOAD_PATH =
  /^\/uploads\/([a-z-]+)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

/** True for a path saveImage made in this folder. Bodies may only point at our own uploads, never any URL. */
export function isUploadPath(value: string, folder: UploadFolder): boolean {
  const match = UPLOAD_PATH.exec(value);
  return match?.[1] === folder;
}

/** A stored path's key in the bucket: /uploads/categories/x.webp → categories/x.webp */
export const objectKey = (storedPath: string) => storedPath.slice(UPLOAD_URL_PREFIX.length + 1);

/**
 * Where a stored path lives in the R2 bucket: its key inside this environment's folder (R2_KEY_PREFIX), if any.
 * /uploads/categories/x.webp → categories/x.webp, or dev/categories/x.webp with R2_KEY_PREFIX=dev.
 * Stored paths never carry the folder, so an environment can only reach the objects in its own folder.
 */
export const bucketKey = (storedPath: string, prefix = env.R2_KEY_PREFIX) =>
  prefix ? `${prefix}/${objectKey(storedPath)}` : objectKey(storedPath);

const r2Base = env.R2_PUBLIC_URL?.replace(/\/+$/, '');

/** The public URL for a stored path (null stays null): the R2 public domain, else this API (development) */
export function uploadUrl(storedPath: string | null): string | null {
  if (!storedPath) return null;
  return r2Base ? `${r2Base}/${bucketKey(storedPath)}` : `${publicUrl}${storedPath}`;
}

/** Deletes an upload that is no longer used. Best effort: a missing file is fine, other errors are only logged. */
export async function removeUpload(storedPath: string | null | undefined, folder: UploadFolder) {
  if (!storedPath || !isUploadPath(storedPath, folder)) return;
  if (useR2) {
    try {
      await deleteObject(bucketKey(storedPath));
    } catch (err) {
      logger.warn({ err, storedPath }, 'Could not delete upload from R2');
    }
    return;
  }
  const file = path.join(UPLOAD_ROOT, objectKey(storedPath));
  // The pattern above already rules out "..", this is a second guard
  if (!file.startsWith(UPLOAD_ROOT + path.sep)) return;
  try {
    await unlink(file);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT')
      logger.warn({ err, storedPath }, 'Could not delete upload');
  }
}
