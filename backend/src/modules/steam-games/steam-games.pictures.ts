import { logger } from '../../lib/logger';
import { MAX_IMAGE_BYTES, saveImage } from '../uploads/uploads.service';

/** Steam's own store pictures. The address is fixed and only the AppID changes, so no other host is ever read */
const ART = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps';

/** One picture saved as ours, or null when the game has none under that name */
async function savePicture(appId: number, file: string): Promise<string | null> {
  try {
    const res = await fetch(`${ART}/${encodeURIComponent(appId)}/${file}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok || Number(res.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES) {
      await res.body?.cancel();
      return null;
    }
    const bytes = Buffer.from(await res.arrayBuffer());
    return bytes.length <= MAX_IMAGE_BYTES ? await saveImage('products', bytes) : null;
  } catch (err) {
    logger.warn({ appId, file, err: (err as Error).message }, 'Steam picture not saved');
    return null;
  }
}

/** The tall cover (2:3, like our top-up covers) and the wide artwork without a title */
export async function saveGamePictures(appId: number) {
  const [cover, banner] = await Promise.all([
    savePicture(appId, 'library_600x900_2x.jpg').then((p) => p ?? savePicture(appId, 'library_600x900.jpg')),
    savePicture(appId, 'library_hero.jpg'),
  ]);
  return { cover, banner };
}
