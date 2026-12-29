import { logger } from '../../lib/logger';
import { MAX_IMAGE_BYTES, removeUpload, saveImage } from '../uploads/uploads.service';
import type { StoreItem } from './steam-games.facts';

/** Steam's own store pictures. The address is fixed and only the AppID changes, so no other host is ever read */
const ART = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps';

/** Newer games keep their pictures in a folder of their own */
const FILE = /^(?:[0-9a-f]{40}\/)?[a-z0-9_]{1,60}\.(?:jpg|png)$/;
const SCREENSHOT = /^steam\/apps\/(\d{1,10})\/((?:[0-9a-f]{40}\/)?ss_[0-9a-f]{40})\.jpg(?:\?.*)?$/;
const MAX_SCREENSHOTS = 5;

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

/** The screenshots Steam shows to every age, in its order, at 1920 × 1080 */
export const screenshotFiles = (appId: number, item: StoreItem | null) =>
  [...(item?.screenshots?.all_ages_screenshots ?? [])]
    .sort((a, b) => a.ordinal - b.ordinal)
    .flatMap(({ filename }) => {
      const match = SCREENSHOT.exec(filename);
      return match && Number(match[1]) === appId ? [`${match[2]}.1920x1080.jpg`] : [];
    })
    .slice(0, MAX_SCREENSHOTS);

/** The tall cover (2:3, like our top-up covers), the wide artwork without a title, and the screenshots */
export async function saveGamePictures(appId: number, item: StoreItem | null) {
  const name = (key: string) => {
    const file = item?.assets?.[key];
    return typeof file === 'string' && FILE.test(file) ? file : null;
  };
  const first = async (files: (string | null)[]) => {
    for (const file of new Set(files)) {
      const saved = file && (await savePicture(appId, file));
      if (saved) return saved;
    }
    return null;
  };
  const [cover, banner, ...screenshots] = await Promise.all([
    first([
      name('library_capsule_2x'),
      name('library_capsule'),
      'library_600x900_2x.jpg',
      'library_600x900.jpg',
    ]),
    first([name('library_hero'), 'library_hero.jpg']),
    ...screenshotFiles(appId, item).map((file) => savePicture(appId, file)),
  ]);
  return { cover, banner, screenshots: screenshots.filter((s) => s !== null) };
}

/** Deletes pictures saved for a game that was not added after all */
export const removePictures = (paths: (string | null)[]) =>
  Promise.all(paths.map((path) => removeUpload(path, 'products')));
