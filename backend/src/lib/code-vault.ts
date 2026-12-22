import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { env } from '../config/env';

/**
 * Delivered gift-card codes are money: they're kept encrypted (AES-256-GCM), so a copy of the database alone
 * can't be used to redeem them. Stored as "enc:v1:<iv>:<tag>:<ciphertext>" (base64url).
 *
 * The key is CODES_ENCRYPTION_KEY (required in production). Losing it loses every stored code: back it up
 * apart from the database. In development without one, a key is derived from JWT_ACCESS_SECRET.
 * Codes stored before encryption (plain text) still read back as they are. Game account passwords for login
 * top-ups are kept the same way while their order runs (see sealSecrets in orders.offers).
 */
const PREFIX = 'enc:v1:';

const key: Buffer = env.CODES_ENCRYPTION_KEY
  ? Buffer.from(env.CODES_ENCRYPTION_KEY, 'base64url')
  : createHash('sha256').update(`codes:${env.JWT_ACCESS_SECRET}`).digest();

export function sealCode(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return `${PREFIX}${iv.toString('base64url')}:${cipher.getAuthTag().toString('base64url')}:${data.toString('base64url')}`;
}

export const isSealed = (stored: string) => stored.startsWith(PREFIX);

/** The code as delivered. A value that can't be opened (wrong key) is never shown as if it were a code */
export function openCode(stored: string): string {
  return openSealed(stored) ?? '[code unreadable: check CODES_ENCRYPTION_KEY]';
}

/** The plain value, or null when it can't be opened (wrong key). Plain values read back as they are */
export function openSealed(stored: string): string | null {
  if (!isSealed(stored)) return stored;
  try {
    const [iv, tag, data] = stored.slice(PREFIX.length).split(':') as [string, string, string];
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString(
      'utf8',
    );
  } catch {
    return null;
  }
}
