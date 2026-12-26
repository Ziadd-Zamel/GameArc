import "server-only";

/*
 * Where games stand in Steam's own top sellers in Egypt, from Steam's public search page (its first 200 games). Not our
 * API: no key, nothing about a visitor is sent, and the page works without it.
 * Kept in memory and read again in the background, so only the first visit after a start can wait, WAIT at most.
 */
const FRESH = 6 * 60 * 60_000;
const RETRY = 10 * 60_000;
const WAIT = 2_000;
const TIMEOUT = 15_000;

const listUrl = (start: number) =>
  `https://store.steampowered.com/search/results/?query&start=${start}&count=100&filter=topsellers&category1=998&cc=EG&l=english&infinite=1`;

let ranks = new Map<number, number>();
let nextRead = 0;
let reading: Promise<void> | null = null;

async function read() {
  try {
    const pages = await Promise.all(
      [0, 100].map(async (start) => {
        const response = await fetch(listUrl(start), {
          cache: "no-store",
          signal: AbortSignal.timeout(TIMEOUT),
        });
        if (!response.ok) throw new Error(`Steam answered ${response.status}`);
        const body = (await response.json()) as { results_html?: string };
        return body.results_html ?? "";
      }),
    );
    // Every row is a place, also the bundles, which have no AppID of their own
    const rows = pages.join("").match(/<a\b[^>]*\bsearch_result_row\b[^>]*>/g) ?? [];
    if (!rows.length) throw new Error("Steam sent no games");
    const found = new Map<number, number>();
    rows.forEach((row, i) => {
      const appId = Number(row.match(/data-ds-appid="(\d+)"/)?.[1]);
      if (appId && !found.has(appId)) found.set(appId, i + 1);
    });
    ranks = found;
    nextRead = Date.now() + FRESH;
  } catch {
    // The last places stay until Steam answers again
    nextRead = Date.now() + RETRY;
  } finally {
    reading = null;
  }
}

/** Steam AppID → its place (1 = sells the most). Empty until Steam has answered once */
export async function getSteamRanks(): Promise<ReadonlyMap<number, number>> {
  if (Date.now() >= nextRead) reading ??= read();
  if (reading && !ranks.size) await Promise.race([reading, new Promise((done) => setTimeout(done, WAIT))]);
  return ranks;
}
