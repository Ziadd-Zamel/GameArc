import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { resetDb, signedIn } from './helpers/db';
import { http } from './helpers/http';

/**
 * Every route in the API, read from the route files themselves, so a route added later without
 * `authenticate` / `authorize` fails this test instead of shipping open.
 */
type Route = { method: 'get' | 'post' | 'patch' | 'put' | 'delete'; path: string };

const SRC = path.join(__dirname, '..', 'src');

function discoverRoutes(): Route[] {
  const routesTs = readFileSync(path.join(SRC, 'routes.ts'), 'utf8');
  // import fooRoutes from './modules/x/x.routes'  |  import { a, b } from './modules/x/x.routes'
  const binding = new Map<string, { file: string; exportName: string }>();
  for (const m of routesTs.matchAll(/import (\w+) from '\.\/(modules\/[\w/.-]+)'/g)) {
    binding.set(m[1]!, { file: m[2]!, exportName: 'default' });
  }
  for (const m of routesTs.matchAll(/import \{([^}]+)\} from '\.\/(modules\/[\w/.-]+)'/g)) {
    for (const name of m[1]!.split(',').map((s) => s.trim())) {
      binding.set(name, { file: m[2]!, exportName: name });
    }
  }

  const routes: Route[] = [];
  for (const m of routesTs.matchAll(/api\.use\('([^']+)', (\w+)\)/g)) {
    const prefix = m[1]!;
    const target = binding.get(m[2]!);
    if (!target) throw new Error(`Unknown router ${m[2]}`);
    const source = readFileSync(path.join(SRC, `${target.file}.ts`), 'utf8');
    const variable = target.exportName === 'default' ? 'router' : target.exportName;
    const verb = new RegExp(`(?:^|\\n)\\s*${variable}\\.(get|post|patch|put|delete)\\(\\s*'([^']*)'`, 'g');
    for (const r of source.matchAll(verb)) {
      routes.push({ method: r[1] as Route['method'], path: `/api/v1${prefix}${r[2] === '/' ? '' : r[2]}` });
    }
  }
  return routes;
}

/** Open to anyone: sign-in, the public store, guest checkout, and the player checks before ordering */
const PUBLIC_PREFIXES = ['/api/v1/auth', '/api/v1/store', '/api/v1/checkout'];
const PUBLIC_ROUTES = new Set([
  'post /api/v1/orders/verify-player',
  'get /api/v1/orders/servers',
  'get /api/v1/orders/steam-countries',
  // The price with its discount, for shoppers not signed in yet
  'post /api/v1/orders/quote',
  // The store front's settings: names, links, whether orders are open (no order rules, no test mode)
  'get /api/v1/settings/public',
]);

/** What a signed-in customer may use: their own account and their own orders */
const CUSTOMER_ROUTES = new Set([
  'get /api/v1/users/me',
  'patch /api/v1/users/me',
  'post /api/v1/users/me/password',
  'post /api/v1/orders',
  'get /api/v1/orders/me',
  'get /api/v1/orders/me/:id',
  'post /api/v1/orders/me/:id/cancel',
  'post /api/v1/orders/me/:id/pay',
  'get /api/v1/orders/me/accounts',
  'post /api/v1/orders/me/accounts/remove',
  'post /api/v1/orders/me/:id/review',
  'post /api/v1/orders/me/:id/steam-invite',
]);

const key = (r: Route) => `${r.method} ${r.path}`;
const isPublic = (r: Route) => PUBLIC_ROUTES.has(key(r)) || PUBLIC_PREFIXES.some((p) => r.path.startsWith(p));
const concrete = (p: string) => p.replace(/:[A-Za-z]+/g, '00000000-0000-4000-8000-000000000000');

const routes = discoverRoutes();
const protectedRoutes = routes.filter((r) => !isPublic(r));
const adminRoutes = protectedRoutes.filter((r) => !CUSTOMER_ROUTES.has(key(r)));

let customerToken = '';

beforeAll(async () => {
  await resetDb();
  customerToken = (await signedIn({ role: 'USER' })).accessToken;
});

describe('route discovery', () => {
  it('finds the API routes (guards against the parser silently finding nothing)', () => {
    expect(routes.length).toBeGreaterThan(100);
    expect(adminRoutes.length).toBeGreaterThan(80);
    // Every listed customer route still exists
    for (const r of CUSTOMER_ROUTES) expect(routes.map(key)).toContain(r);
  });
});

describe('without a token', () => {
  it.each(protectedRoutes.map((r) => [key(r), r] as const))('%s → 401', async (_name, r) => {
    const res = await http(r.method, concrete(r.path)).send({});
    expect(res.status).toBe(401);
  });
});

describe('as a customer (USER role)', () => {
  it.each(adminRoutes.map((r) => [key(r), r] as const))('%s → 403', async (_name, r) => {
    const res = await http(r.method, concrete(r.path), { token: customerToken }).send({});
    expect(res.status).toBe(403);
  });
});

describe('public settings', () => {
  it('shows the store front what it needs and nothing about order rules or test mode', async () => {
    const res = await http('get', '/api/v1/settings/public');
    expect(res.status).toBe(200);
    for (const secret of [
      'testMode',
      'autoFulfill',
      'tryNextProvider',
      'maxCostIncreasePct',
      'defaultMarginPct',
    ]) {
      expect(res.body).not.toHaveProperty(secret);
    }
  });
});
