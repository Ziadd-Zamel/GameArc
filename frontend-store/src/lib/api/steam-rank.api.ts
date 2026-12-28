import "server-only";

/*
 * Where games stand in Steam's own top sellers in Egypt, from Steam's public search page (its first 200 games). Not our
 * API: no key, nothing about a visitor is sent, and the page works without it.
 * Kept in memory and read again in the background, so only the first visit after a start can wait, WAIT at most.
 * The answer is also in Next's cache (never `no-store`: Home uses this and has to stay a cached page).
 */
const FRESH = 60 * 60_000;
/** Seconds Steam's answer is used before it is asked again */
const REVALIDATE = 6 * 60 * 60;
const RETRY = 10 * 60_000;
const WAIT = 2_000;
const TIMEOUT = 15_000;

const listUrl = (start: number) =>
  `https://store.steampowered.com/search/results/?query&start=${start}&count=100&filter=topsellers&category1=998&cc=EG&l=english&infinite=1`;

export type SteamRanks = {
  /** Steam AppID → its place (1 = sells the most) */
  places: ReadonlyMap<number, number>;
  /** The same by the game's English name, see nameKey */
  names: ReadonlyMap<string, number>;
};

/** "Baldur's Gate 3" and "baldurs-gate-3" → "baldursgate3": our cards have no AppID, but their address is the name */
export const nameKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/&amp;/g, "and")
    .replace(/&#?\w+;/g, "")
    .replace(/[^a-z0-9]/g, "");

let ranks: SteamRanks = { places: new Map(), names: new Map() };
let nextRead = 0;
let reading: Promise<void> | null = null;

async function read() {
  try {
    const pages = await Promise.all(
      [0, 100].map(async (start) => {
        const response = await fetch(listUrl(start), {
          next: { revalidate: REVALIDATE },
          signal: AbortSignal.timeout(TIMEOUT),
        });
        if (!response.ok) throw new Error(`Steam answered ${response.status}`);
        const body = (await response.json()) as { results_html?: string };
        return body.results_html ?? "";
      }),
    );
    // Every row is a place, also the bundles, which have no AppID of their own
    const rows = pages.join("").match(/<a\b[^>]*\bsearch_result_row\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
    if (!rows.length) throw new Error("Steam sent no games");
    const places = new Map<number, number>();
    const names = new Map<string, number>();
    rows.forEach((row, i) => {
      const appId = Number(row.match(/data-ds-appid="(\d+)"/)?.[1]);
      const name = nameKey(row.match(/class="title">([^<]*)</)?.[1] ?? "");
      if (!appId || places.has(appId)) return;
      places.set(appId, i + 1);
      if (name && !names.has(name)) names.set(name, i + 1);
    });
    ranks = { places, names };
    nextRead = Date.now() + FRESH;
  } catch {
    // The last places stay until Steam answers again
    nextRead = Date.now() + RETRY;
  } finally {
    reading = null;
  }
}

/** Empty until Steam has answered once */
export async function getSteamRanks(): Promise<SteamRanks> {
  if (Date.now() >= nextRead) reading ??= read();
  if (reading && !ranks.places.size)
    await Promise.race([reading, new Promise((done) => setTimeout(done, WAIT))]);
  return ranks;
}
