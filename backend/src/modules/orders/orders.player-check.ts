import { logger } from '../../lib/logger';
import { prisma } from '../../lib/prisma';
import { getAdapter } from '../providers/adapters';
import type { ProviderAdapter, ProviderConfig, ServerOption } from '../providers/adapters/types';
import { adapterFields } from './orders.offers';
import type { VerifyPlayerBody } from './orders.schema';

export type PlayerCheck = {
  valid: boolean | null;
  playerName: string | null;
  message: string | null;
  /** false = no supplier can check this game, so trying again won't help */
  supported: boolean;
};

/** The only suppliers asked, whichever one sells the package (the owner's decision) */
const CHECKERS = ['g2bulk', 'galaxylink'];

/** G2Bulk's code for games it can check but that we don't buy from it, by product slug */
const G2BULK_GAMES: Record<string, string> = {
  'afk-journey': 'afkjourney',
  'age-of-empires-mobile': 'aoem',
  'arena-breakout-infinite': 'arena_breakout_infinite',
  'blood-strike': 'bloodstrike',
  'dragonheir-silent-gods': 'dragonheir',
  'farlight-84': 'farlight84',
  'honor-of-kings': 'hok',
  'identity-v': 'identityv',
  'punishing-gray-raven': 'pgr',
  'where-winds-meet': 'wwm',
  'whiteout-survival': 'whiteout_survival',
};

type Checker = { slug: string; sku: string; adapter: ProviderAdapter; config: ProviderConfig };

/** One item per checking supplier: the package's own, else another package's of the same region (same game) */
async function checkersFor(packageId: string): Promise<Checker[]> {
  const [providers, pack] = await Promise.all([
    prisma.provider.findMany({
      where: { slug: { in: CHECKERS }, isActive: true },
      select: { slug: true, apiBaseUrl: true, settings: true },
    }),
    prisma.productPackage.findUnique({
      where: { id: packageId },
      select: {
        productRegion: {
          select: {
            product: { select: { slug: true, kind: true } },
            packages: {
              select: {
                id: true,
                offers: {
                  where: { topup: { provider: { slug: { in: CHECKERS } } } },
                  select: { topup: { select: { providerSku: true, provider: { select: { slug: true } } } } },
                },
              },
            },
          },
        },
      },
    }),
  ]);
  if (pack?.productRegion.product.kind !== 'TOPUP') return [];
  const { product, packages } = pack.productRegion;
  const items = [...packages]
    .sort((a, b) => Number(b.id === packageId) - Number(a.id === packageId))
    .flatMap((p) => p.offers.map((o) => o.topup));

  return providers.flatMap((p) => {
    const adapter = getAdapter(p.slug);
    const game = p.slug === 'g2bulk' ? G2BULK_GAMES[product.slug] : undefined;
    // The check only reads the game from a G2Bulk SKU ("game:item")
    const sku = items.find((t) => t?.provider?.slug === p.slug)?.providerSku ?? (game && `${game}:1`);
    if (!sku || !adapter?.verifyPlayer || !adapter.isConfigured()) return [];
    const config = { apiBaseUrl: p.apiBaseUrl, settings: (p.settings ?? {}) as Record<string, unknown> };
    return [{ slug: p.slug, sku, adapter, config }];
  });
}

const SERVERS_CACHE_MS = 60 * 60 * 1000;
const serverLists = new Map<string, { at: number; servers: ServerOption[] }>();
const plain = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The chosen server as this supplier calls it: the list it was picked from may be another supplier's.
 * null = this supplier doesn't know that server, and would call a real player invalid.
 */
async function serverFor(checker: Checker, value: string, label: string | undefined) {
  const key = `${checker.slug}|${checker.sku}`;
  let known = serverLists.get(key);
  if (!known || Date.now() - known.at > SERVERS_CACHE_MS) {
    const servers = (await checker.adapter.fetchServers?.(checker.config, { sku: checker.sku })) ?? [];
    known = { at: Date.now(), servers };
    serverLists.set(key, known);
  }
  // No list: the game's server is typed (Mobile Legends' zone)
  if (!known.servers.length) return value;
  const names = [value, label ?? value].map(plain);
  const same =
    known.servers.find((s) => s.value === value) ??
    known.servers.find((s) => names.includes(plain(s.label)) || names.includes(plain(s.value)));
  return same?.value ?? null;
}

type Answer = 'valid' | 'invalid' | 'unknown' | 'unsupported';

/**
 * Asks G2Bulk and GalaxyLink together. A supplier that finds the player settles it; otherwise one clear no is a no.
 * `takeLookup` counts each supplier call against the store's daily limit.
 */
export async function checkPlayer(
  body: VerifyPlayerBody,
  serverLabel: string | undefined,
  takeLookup: () => boolean,
): Promise<PlayerCheck> {
  const checkers = await checkersFor(body.packageId);
  const fields = adapterFields(body.fields);

  const ask = async (checker: Checker): Promise<{ answer: Answer; name?: string | null }> => {
    if (!takeLookup()) return { answer: 'unknown' };
    const serverId = fields.serverId && (await serverFor(checker, fields.serverId, serverLabel));
    if (serverId === null) return { answer: 'unsupported' };
    const check = await checker.adapter.verifyPlayer!(checker.config, {
      kind: 'topup',
      sku: checker.sku,
      fields: { ...fields, serverId },
    });
    if (check.valid) return { answer: 'valid', name: check.playerName };
    if (check.valid === false) return { answer: 'invalid' };
    return { answer: check.unsupported ? 'unsupported' : 'unknown' };
  };

  const answers = await Promise.all(
    checkers.map(async (checker) => {
      let deadline: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          ask(checker),
          new Promise<{ answer: Answer; name?: string | null }>((resolve) => {
            deadline = setTimeout(() => resolve({ answer: 'unknown' }), 8_000);
          }),
        ]);
      } catch (err) {
        logger.warn({ provider: checker.slug, err: (err as Error).message }, 'Player check failed');
        return { answer: 'unknown' as const, name: null };
      } finally {
        clearTimeout(deadline);
      }
    }),
  );

  const found = answers.filter((a) => a.answer === 'valid');
  const base = { playerName: null, message: null, supported: true };
  if (found.length) return { ...base, valid: true, playerName: found.find((a) => a.name)?.name ?? null };
  if (answers.some((a) => a.answer === 'invalid')) return { ...base, valid: false };
  return { ...base, valid: null, supported: answers.some((a) => a.answer === 'unknown') };
}
