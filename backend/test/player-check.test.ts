import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkableServers, checkerLists, checkPlayer } from '../src/modules/orders/orders.player-check';

const adapter = () => ({ isConfigured: () => true, verifyPlayer: vi.fn(), fetchServers: vi.fn() });
const adapters = vi.hoisted((): Record<string, ReturnType<typeof adapter>> => ({}));
const db = vi.hoisted(() => ({
  $disconnect: vi.fn(),
  provider: { findMany: vi.fn() },
  productPackage: { findUnique: vi.fn() },
}));
vi.mock('../src/lib/prisma', () => ({ prisma: db }));
vi.mock('../src/modules/providers/adapters', async (original) => ({
  ...(await original<object>()),
  getAdapter: (slug: string) => adapters[slug],
}));

const PACK = '11111111-1111-4111-8111-111111111111';
let game = 0;
const item = (slug: string, providerSku: string) => ({ topup: { providerSku, provider: { slug } } });
function product(slug: string, own: object[], others: object[] = []) {
  db.productPackage.findUnique.mockResolvedValue({
    productRegion: {
      id: `r${game}`,
      product: { slug, kind: 'TOPUP' },
      packages: [
        { id: 'other', offers: others },
        { id: PACK, offers: own },
      ],
    },
  });
}
const says = (valid: boolean | null, extra = {}) => ({ valid, playerName: null, message: null, ...extra });
const check = (fields = {}, label?: string, take = () => true) =>
  checkPlayer({ packageId: PACK, fields: { PLAYER_ID: '123', ...fields } }, label, take);

beforeEach(() => {
  game += 1; // Server lists are kept per item: a new item for each test
  adapters.g2bulk = adapter();
  adapters.galaxylink = adapter();
  for (const a of Object.values(adapters)) a.fetchServers.mockResolvedValue([]);
  db.provider.findMany.mockResolvedValue(
    ['g2bulk', 'galaxylink'].map((slug) => ({ slug, apiBaseUrl: 'https://x.test', settings: {} })),
  );
  product('some-game', [], [item('g2bulk', `g${game}:1`), item('galaxylink', `L${game}`)]);
});

describe('player check', () => {
  it('asks G2Bulk and GalaxyLink for a package neither of them sells, through the same game', async () => {
    adapters.g2bulk!.verifyPlayer.mockResolvedValue(says(false));
    adapters.galaxylink!.verifyPlayer.mockResolvedValue(says(true, { playerName: 'Nick' }));
    await expect(check()).resolves.toMatchObject({ valid: true, playerName: 'Nick', supported: true });
    expect(adapters.g2bulk!.verifyPlayer.mock.calls[0]![1].sku).toBe(`g${game}:1`);
    expect(adapters.galaxylink!.verifyPlayer.mock.calls[0]![1].sku).toBe(`L${game}`);
  });

  it('uses the game code when no package of the game is bought from G2Bulk', async () => {
    product('afk-journey', []);
    adapters.g2bulk!.verifyPlayer.mockResolvedValue(says(false));
    await expect(check()).resolves.toMatchObject({ valid: false });
    expect(adapters.g2bulk!.verifyPlayer.mock.calls[0]![1].sku).toBe('afkjourney:1');
    expect(adapters.galaxylink!.verifyPlayer).not.toHaveBeenCalled();
  });

  it('asks nobody about a game the page offers no check for', async () => {
    product('honkai-star-rail', [], [item('g2bulk', 'hsr:1'), item('galaxylink', 'L1')]);
    await expect(check()).resolves.toMatchObject({ valid: null, supported: false });
    expect(adapters.g2bulk!.verifyPlayer).not.toHaveBeenCalled();
  });

  it('one clear no is a no when the other supplier fails', async () => {
    adapters.g2bulk!.verifyPlayer.mockRejectedValue(new Error('down'));
    adapters.galaxylink!.verifyPlayer.mockResolvedValue(says(false));
    await expect(check()).resolves.toMatchObject({ valid: false });
  });

  it('tells "no check for this game" from "could not check now"', async () => {
    adapters.g2bulk!.verifyPlayer.mockResolvedValue(says(null, { unsupported: true }));
    adapters.galaxylink!.verifyPlayer.mockResolvedValue(says(null, { unsupported: true }));
    await expect(check()).resolves.toMatchObject({ valid: null, supported: false });
    adapters.galaxylink!.verifyPlayer.mockRejectedValue(new Error('down'));
    await expect(check()).resolves.toMatchObject({ valid: null, supported: true });
    product('some-game', []);
    await expect(check()).resolves.toMatchObject({ valid: null, supported: false });
  });

  it("sends each supplier its own name for the server, and skips one that doesn't know it", async () => {
    adapters.g2bulk!.fetchServers.mockResolvedValue([{ label: 'Europe', value: 'eu' }]);
    adapters.galaxylink!.fetchServers.mockResolvedValue([{ label: 'Asia', value: 'os_asia' }]);
    adapters.g2bulk!.verifyPlayer.mockResolvedValue(says(true));
    await check({ SERVER_ID: '77' }, 'Europe');
    expect(adapters.g2bulk!.verifyPlayer.mock.calls[0]![1].fields.serverId).toBe('eu');
    expect(adapters.galaxylink!.verifyPlayer).not.toHaveBeenCalled();
    await expect(check({ SERVER_ID: '3756' }, 'HMT')).resolves.toMatchObject({
      valid: null,
      supported: false,
    });
  });

  it('lists only the servers G2Bulk or GalaxyLink has, once each', async () => {
    const server = (value: string, label: string) => ({ value, label });
    const list = [
      server('os_asia', 'Asia'),
      server('os_usa', 'America'),
      server('os_cht', 'TW/HK/MO'),
      server('6198', 'HMT(HK, MO, TW)'),
      server('2119', 'cht'),
      server('3756', 'HMT'),
      server('77', 'Moon'),
    ];
    adapters.g2bulk!.fetchServers.mockResolvedValue([
      server('Asia', 'Asia'),
      server('os_cht', 'Taiwan, Hong Kong and Macau'),
    ]);
    adapters.galaxylink!.fetchServers.mockResolvedValue([server('NA', 'North America')]);
    const values = async (seller: string) =>
      checkableServers(seller, list, (await checkerLists(PACK)).known).map((s) => s.value);
    await expect(values('foxreload')).resolves.toEqual(['os_asia', 'os_usa', 'os_cht']);
    await expect(values('galaxylink')).resolves.toEqual(['os_asia', 'os_usa', 'os_cht', '77']);
  });

  it('keeps the whole list when neither supplier gives one', async () => {
    adapters.galaxylink!.fetchServers.mockRejectedValue(new Error('down'));
    const list = [{ value: 'a', label: 'A' }];
    await expect(checkerLists(PACK)).resolves.toEqual({ known: [], complete: false });
    expect(checkableServers('foxreload', list, [])).toEqual(list);
    const twice = [...list, { value: '3728', label: 'HMT' }, { value: 'tw', label: 'TW,HK,MO' }];
    expect(checkableServers('foxreload', twice, [])).toEqual(twice.slice(0, 2));
  });

  it('sends a typed server as it is when the supplier lists none', async () => {
    adapters.g2bulk!.verifyPlayer.mockResolvedValue(says(true));
    adapters.galaxylink!.verifyPlayer.mockResolvedValue(says(null));
    await check({ SERVER_ID: '2012' });
    expect(adapters.g2bulk!.verifyPlayer.mock.calls[0]![1].fields.serverId).toBe('2012');
  });

  it("asks nobody once the store's daily limit is used up", async () => {
    await expect(check({}, undefined, () => false)).resolves.toMatchObject({ valid: null, supported: true });
    expect(adapters.g2bulk!.verifyPlayer).not.toHaveBeenCalled();
  });
});
