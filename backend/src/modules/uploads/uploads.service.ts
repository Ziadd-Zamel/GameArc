import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env, publicUrl, useR2 } from '../../config/env';
import { logger } from '../../lib/logger';
import { deleteObject, putObject } from '../../lib/r2';
import { ApiError } from '../../utils/api-error';

/**
 * A stored path names where its file lives: /uploads/<key>, where <key> is [<prefix>/]<folder>/<uuid>.<ext>.
 * With Cloudflare R2 set up the file is the bucket object <key>; without it (development) it is on disk under
 * UPLOAD_ROOT, served by app.ts under UPLOAD_URL_PREFIX. <prefix> is the R2_KEY_PREFIX of the environment that
 * uploaded it (none for production), so an environment holding another one's paths (development started from a
 * copy of production's data) still shows those images, while its own uploads stay in its own folder.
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

  const storedPath = uploadPath(folder, `${randomUUID()}.${type.ext}`);
  if (useR2) {
    try {
      await putObject(objectKey(storedPath), bytes, CONTENT_TYPES[type.ext]);
    } catch (err) {
      logger.error({ err, folder }, 'Image upload to R2 failed');
      throw new ApiError(502, "The image couldn't be stored. Try again.");
    }
  } else {
    const file = path.join(UPLOAD_ROOT, objectKey(storedPath));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes, { flag: 'wx' });
  }
  return storedPath;
}

/** The stored path for a new upload in this environment: /uploads/[<R2_KEY_PREFIX>/]<folder>/<name> */
export const uploadPath = (folder: UploadFolder, name: string, prefix = env.R2_KEY_PREFIX) =>
  `${UPLOAD_URL_PREFIX}/${prefix ? `${prefix}/` : ''}${folder}/${name}`;

const UPLOAD_PATH = new RegExp(
  `^/uploads/(?:([a-z0-9][a-z0-9-]{0,30})/)?(${UPLOAD_FOLDERS.join('|')})/` +
    '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|png|webp)$',
);

/**
 * True for a path saveImage made in this folder, at the bucket root or in this environment's folder. Bodies may
 * only point at our own uploads, never any URL, and never into another environment's folder.
 */
export function isUploadPath(value: string, folder: UploadFolder, prefix = env.R2_KEY_PREFIX): boolean {
  const match = UPLOAD_PATH.exec(value);
  return match?.[2] === folder && (match[1] === undefined || match[1] === prefix);
}

/** A stored path's key in the bucket: /uploads/categories/x.webp → categories/x.webp, /uploads/dev/… → dev/… */
export const objectKey = (storedPath: string) => storedPath.slice(UPLOAD_URL_PREFIX.length + 1);

/**
 * True when the file is this environment's own upload: in its folder (R2_KEY_PREFIX), or at the root when it has
 * none. Only those may be deleted, so development never deletes a production image and production never touches
 * development's folder.
 */
export function isOwnUpload(storedPath: string, prefix = env.R2_KEY_PREFIX): boolean {
  return (UPLOAD_PATH.exec(storedPath)?.[1] ?? '') === (prefix ?? '');
}

const r2Base = env.R2_PUBLIC_URL?.replace(/\/+$/, '');

/** The public URL for a stored path (null stays null): the R2 public domain, else this API (development) */
export function uploadUrl(storedPath: string | null): string | null {
  if (!storedPath) return null;
  return r2Base ? `${r2Base}/${objectKey(storedPath)}` : `${publicUrl}${storedPath}`;
}

/** Deletes an upload that is no longer used. Best effort: a missing file is fine, other errors are only logged. */
export async function removeUpload(storedPath: string | null | undefined, folder: UploadFolder) {
  if (!storedPath || !isUploadPath(storedPath, folder) || !isOwnUpload(storedPath)) return;
  if (useR2) {
    try {
      await deleteObject(objectKey(storedPath));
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
