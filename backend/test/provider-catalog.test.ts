import { beforeEach, describe, expect, it } from 'vitest';
import { createProvider, prisma, resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

let token = '';
let providerId = '';

beforeEach(async () => {
  await resetDb();
  token = (await signedIn({ role: 'ADMIN' })).accessToken;
  providerId = (await createProvider('g2bulk')).id;
});

async function game(name: string, inStock: (boolean | null)[]) {
  const parent = await prisma.topup.create({
    data: { providerId, name, slug: name.toLowerCase().replace(/ /g, '-') },
  });
  await prisma.topup.createMany({
    data: inStock.map((stock, i) => ({
      providerId,
      parentId: parent.id,
      name: `${i + 1}00`,
      slug: `${name}-${i}`.toLowerCase().replace(/ /g, '-'),
      providerSku: `${name}:${i}`,
      providerPrice: 1,
      inStock: stock,
    })),
  });
}

describe('provider games list', () => {
  it('lists games whose stock is not reported, and hides only sold-out ones', async () => {
    await game('Marvel Rivals', [null, null]);
    await game('Sold Out Game', [false]);
    await game('PUBG Mobile', [true, false]);

    const res = await http('get', `/api/v1/topups/games?providerId=${providerId}`, { token });

    expect(res.status).toBe(200);
    const games = (res.body as { data: { name: string; total: number; inStock: number }[] }).data;
    expect(games.map((g) => [g.name, g.total, g.inStock])).toEqual([
      ['Marvel Rivals', 2, 2],
      ['PUBG Mobile', 2, 1],
    ]);
  });
});
