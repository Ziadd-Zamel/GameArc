import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { env } from '../config/env';

/**
 * Cloudflare R2 (S3-compatible API). Docs: developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/
 * The keys only ever travel in the signed requests the SDK builds; they are never logged.
 */
let client: S3Client | null = null;

function r2(): S3Client {
  if (!env.R2_BUCKET || !env.R2_ACCOUNT_ID || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) {
    throw new Error('Cloudflare R2 is not configured');
  }
  client ??= new S3Client({
    region: 'auto', // required by the SDK, not used by R2
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
    // Newer SDK versions add checksum headers to every request; only send them when an API requires one
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
  return client;
}

/** Uploads an object. Names are random and never reused, so browsers and the CDN may cache it for good. */
export async function putObject(key: string, body: Buffer, contentType: string) {
  await r2().send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
      // Never overwrite: a clash would mean two records share one picture
      IfNoneMatch: '*',
    }),
  );
}

export async function deleteObject(key: string) {
  await r2().send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));
}

/** The object's size in bytes, or null when it isn't in the bucket */
export async function objectSize(key: string): Promise<number | null> {
  try {
    const res = await r2().send(new HeadObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));
    return res.ContentLength ?? 0;
  } catch (err) {
    const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404) return null;
    throw err;
  }
}
