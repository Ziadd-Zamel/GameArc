import { z } from 'zod';
import { logger } from '../../lib/logger';

/**
 * What Steam's public store says about a game: the picture names, screenshots and reviews from its item list, and
 * languages, PC requirements and ratings from its app page. Only fixed Steam addresses are read, by AppID.
 */
const ITEMS = 'https://api.steampowered.com/IStoreBrowseService/GetItems/v1';
const APP = 'https://store.steampowered.com/api/appdetails';

const shot = z.object({ filename: z.string(), ordinal: z.number().default(0) });
const itemsSchema = z.object({
  response: z.object({
    store_items: z.array(
      z.object({
        appid: z.number(),
        /** The tags players gave the game, the most chosen first */
        tags: z.array(z.object({ tagid: z.number() })).optional(),
        assets: z.record(z.string(), z.unknown()).optional(),
        screenshots: z.object({ all_ages_screenshots: z.array(shot).default([]) }).optional(),
        reviews: z
          .object({
            summary_filtered: z
              .object({ review_count: z.number(), percent_positive: z.number() })
              .partial()
              .optional(),
          })
          .optional(),
        release: z.object({ steam_release_date: z.number().optional() }).optional(),
      }),
    ),
  }),
});
export type StoreItem = z.infer<typeof itemsSchema>['response']['store_items'][number];

const appSchema = z.object({
  developers: z.array(z.string()).default([]),
  publishers: z.array(z.string()).default([]),
  supported_languages: z.string().default(''),
  // An empty list when the game has none
  pc_requirements: z
    .object({ minimum: z.string().default(''), recommended: z.string().default('') })
    .catch({ minimum: '', recommended: '' }),
  platforms: z
    .object({ windows: z.boolean(), mac: z.boolean(), linux: z.boolean() })
    .catch({ windows: true, mac: false, linux: false }),
  categories: z.array(z.object({ id: z.number() })).default([]),
  metacritic: z.object({ score: z.number() }).optional(),
  ratings: z
    .object({ pegi: z.object({ rating: z.string() }).optional() })
    .nullish()
    .catch(null),
});
type App = z.infer<typeof appSchema>;

async function readJson(url: string) {
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as unknown;
}

/** null when Steam does not answer: the game can still be added with less on its page */
export async function readStoreItem(appId: number): Promise<StoreItem | null> {
  try {
    const query = {
      ids: [{ appid: appId }],
      context: { language: 'english', country_code: 'US' },
      data_request: {
        include_assets: true,
        include_screenshots: true,
        include_reviews: true,
        include_release: true,
        include_tag_count: 20,
      },
    };
    const body = await readJson(`${ITEMS}?input_json=${encodeURIComponent(JSON.stringify(query))}`);
    return itemsSchema.parse(body).response.store_items.find((i) => i.appid === appId) ?? null;
  } catch (err) {
    logger.warn({ appId, err: (err as Error).message }, "Steam's item list not read");
    return null;
  }
}

async function readApp(appId: number): Promise<App | null> {
  try {
    const body = await readJson(`${APP}?appids=${encodeURIComponent(appId)}&l=english&cc=us`);
    const answer = z.record(z.string(), z.object({ data: z.unknown() })).parse(body);
    return appSchema.parse(answer[String(appId)]?.data);
  } catch (err) {
    logger.warn({ appId, err: (err as Error).message }, "Steam's game page not read");
    return null;
  }
}

/** Steam's words for a requirement → ours, which the store writes in the page's language */
const PARTS = {
  os: /^os$/i,
  processor: /^(processor|cpu)$/i,
  memory: /^(memory|ram)$/i,
  graphics: /^(graphics|video card|gpu)$/i,
  storage: /^(storage|hard drive|hard disk space|disk space)$/i,
  directx: /^directx.{0,10}$/i,
  network: /^network$/i,
  notes: /^additional notes$/i,
} as const;
type Part = keyof typeof PARTS;
export type Requirement = { part: Part; value: string };

/** Steam's player modes, by its category numbers */
const MODES = {
  SINGLE: [2],
  ONLINE_COOP: [38],
  ONLINE_PVP: [36],
  LOCAL: [24, 37, 39],
  MMO: [20],
  CROSS_PLATFORM: [27],
} as const;
export type Mode = keyof typeof MODES | 'MULTI';

export type GameInfo = {
  developers: string[];
  publishers: string[];
  /** YYYY-MM-DD */
  releasedOn: string | null;
  modes: Mode[];
  controller: 'FULL' | 'PARTIAL' | null;
  /** In Steam's English words; audio = spoken too, not only written */
  languages: { name: string; audio: boolean }[];
  platforms: { windows: boolean; mac: boolean; linux: boolean };
  /** Europe's age rating: 3, 7, 12, 16 or 18 */
  pegi: number | null;
  metacritic: number | null;
  /** Steam customers' reviews on the day the game was added */
  reviews: { percent: number; count: number } | null;
  minimum: Requirement[];
  recommended: Requirement[];
};

const ENTITIES: Record<string, string> = {
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  nbsp: ' ',
  reg: '',
  trade: '',
};

/** Plain words out of Steam's HTML. The store shows them as text, never as HTML */
const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d{1,6})|([a-z]{2,6}));/gi, (_all, code?: string, name?: string) =>
      code ? String.fromCodePoint(Math.min(Number(code), 0x10ffff)) : (ENTITIES[name!.toLowerCase()] ?? ' '),
    )
    .replace(/[®™©]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function parseRequirements(html: string): Requirement[] {
  const found = new Map<Part, string>();
  for (const line of html.split(/<\/li>|<br\s*\/?>/i)) {
    const match = /<strong>([^<]{1,40})<\/strong>([\s\S]*)/i.exec(line);
    if (!match) continue;
    const label = plain(match[1]!).replace(/[\s:*]+$/, '');
    const part = (Object.keys(PARTS) as Part[]).find((p) => PARTS[p].test(label));
    const value = plain(match[2]!).slice(0, 300);
    if (part && value && !found.has(part)) found.set(part, value);
  }
  return [...found].map(([part, value]) => ({ part, value }));
}

/** "English<strong>*</strong>, French<br><strong>*</strong>languages with full audio support" */
export const parseLanguages = (html: string) =>
  html
    .split(/<br\s*\/?>/i)[0]!
    .split(',')
    .map((one) => ({ name: plain(one).replace(/\*/g, '').trim().slice(0, 60), audio: one.includes('*') }))
    .filter((l) => l.name)
    .slice(0, 60);

const names = (list: string[]) =>
  list
    .map((n) => plain(n).slice(0, 100))
    .filter(Boolean)
    .slice(0, 4);

export function toGameInfo(app: App, item: StoreItem | null): GameInfo {
  const ids = new Set(app.categories.map((c) => c.id));
  const modes: Mode[] = (Object.keys(MODES) as (keyof typeof MODES)[]).filter((m) =>
    MODES[m].some((id) => ids.has(id)),
  );
  // Steam only says "multi-player" for some games
  if (ids.has(1) && !modes.some((m) => m !== 'SINGLE' && m !== 'CROSS_PLATFORM')) modes.push('MULTI');
  const released = item?.release?.steam_release_date;
  const pegi = Number(app.ratings?.pegi?.rating);
  const reviews = item?.reviews?.summary_filtered;
  return {
    developers: names(app.developers),
    publishers: names(app.publishers),
    releasedOn: released ? new Date(released * 1000).toISOString().slice(0, 10) : null,
    modes,
    controller: ids.has(28) ? 'FULL' : ids.has(18) ? 'PARTIAL' : null,
    languages: parseLanguages(app.supported_languages),
    platforms: app.platforms,
    pegi: [3, 7, 12, 16, 18].includes(pegi) ? pegi : null,
    metacritic: app.metacritic?.score ?? null,
    reviews:
      reviews?.review_count && reviews.percent_positive
        ? { percent: reviews.percent_positive, count: reviews.review_count }
        : null,
    minimum: parseRequirements(app.pc_requirements.minimum),
    recommended: parseRequirements(app.pc_requirements.recommended),
  };
}

export async function readGameInfo(appId: number, item: StoreItem | null): Promise<GameInfo | null> {
  const app = await readApp(appId);
  return app && toGameInfo(app, item);
}
