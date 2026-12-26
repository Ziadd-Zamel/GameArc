import { z } from 'zod';
import { logger } from '../../lib/logger';
import { MAX_IMAGE_BYTES, saveImage } from '../uploads/uploads.service';

/** Steam's own store pictures. The address is fixed and only the AppID changes, so no other host is ever read */
const ART = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps';

/** Steam's public list of a game's picture names: newer games keep them in a folder of their own */
const LIST = 'https://api.steampowered.com/IStoreBrowseService/GetItems/v1';
const FILE = /^(?:[0-9a-f]{40}\/)?[a-z0-9_]{1,60}\.(?:jpg|png)$/;

const listSchema = z.object({
  response: z.object({
    store_items: z.array(
      z.object({ appid: z.number(), assets: z.record(z.string(), z.unknown()).optional() }),
    ),
  }),
});

async function pictureNames(appId: number) {
  try {
    const query = {
      ids: [{ appid: appId }],
      context: { language: 'english', country_code: 'US' },
      data_request: { include_assets: true },
    };
    const res = await fetch(`${LIST}?input_json=${encodeURIComponent(JSON.stringify(query))}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    const { store_items } = listSchema.parse(await res.json()).response;
    const assets = store_items.find((i) => i.appid === appId)?.assets ?? {};
    return (key: string) => {
      const file = assets[key];
      return typeof file === 'string' && FILE.test(file) ? file : null;
    };
  } catch (err) {
    logger.warn({ appId, err: (err as Error).message }, "Steam's picture list not read");
    return () => null;
  }
}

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
  const name = await pictureNames(appId);
  const first = async (files: (string | null)[]) => {
    for (const file of new Set(files)) {
      const saved = file && (await savePicture(appId, file));
      if (saved) return saved;
    }
    return null;
  };
  const [cover, banner] = await Promise.all([
    first([
      name('library_capsule_2x'),
      name('library_capsule'),
      'library_600x900_2x.jpg',
      'library_600x900.jpg',
    ]),
    first([name('library_hero'), 'library_hero.jpg']),
  ]);
  return { cover, banner };
}
