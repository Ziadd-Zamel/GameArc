import type { RequestHandler } from 'express';
import type { Prisma } from '@prisma/client';
import { type ActivityArea, recordActivity } from '../lib/activity';

/**
 * Logs every change an admin makes in the dashboard (create / edit / delete / reorder), once it succeeded.
 * Orders, payments and logins are logged where they happen instead (with more detail), so they're not here.
 */

type Rule = {
  method: string;
  path: RegExp;
  area: ActivityArea;
  action: string;
  /** The readable line; `label` is the thing's name from the answer or the request */
  message: (label: string) => string;
  targetType: string;
};

const rule = (
  method: string,
  path: RegExp,
  area: ActivityArea,
  action: string,
  targetType: string,
  message: Rule['message'],
): Rule => ({ method, path, area, action, targetType, message });

const named = (what: string, label: string) => (label ? `${what} "${label}"` : what);

const RULES: Rule[] = [
  rule(
    'POST',
    /^\/categories$/,
    'CATALOG',
    'category.created',
    'category',
    (l) => `Created ${named('category', l)}`,
  ),
  rule(
    'PUT',
    /^\/categories\/sort$/,
    'CATALOG',
    'category.sorted',
    'category',
    () => 'Reordered the categories',
  ),
  rule(
    'PATCH',
    /^\/categories\/[^/]+$/,
    'CATALOG',
    'category.updated',
    'category',
    (l) => `Updated ${named('category', l)}`,
  ),
  rule(
    'DELETE',
    /^\/categories\/[^/]+$/,
    'CATALOG',
    'category.deleted',
    'category',
    (l) => `Deleted ${named('category', l)}`,
  ),

  rule(
    'POST',
    /^\/steam-games$/,
    'CATALOG',
    'product.created',
    'product',
    (l) => `Added the Steam game ${named('product', l)}`,
  ),
  rule(
    'PUT',
    /^\/steam-games\/[^/]+\/editions$/,
    'CATALOG',
    'product.updated',
    'product',
    (l) => `Changed the prices of the Steam game ${named('product', l)}`,
  ),
  rule(
    'POST',
    /^\/steam-games\/[^/]+\/editions$/,
    'CATALOG',
    'package.created',
    'product',
    (l) => `Added editions to the Steam game ${named('product', l)}`,
  ),
  rule(
    'POST',
    /^\/products$/,
    'CATALOG',
    'product.created',
    'product',
    (l) => `Created ${named('product', l)}`,
  ),
  rule(
    'PATCH',
    /^\/products\/[^/]+$/,
    'CATALOG',
    'product.updated',
    'product',
    (l) => `Updated ${named('product', l)}`,
  ),
  rule(
    'DELETE',
    /^\/products\/[^/]+$/,
    'CATALOG',
    'product.deleted',
    'product',
    (l) => `Deleted ${named('product', l)}`,
  ),
  rule(
    'PUT',
    /^\/products\/[^/]+\/groups$/,
    'CATALOG',
    'product.groups',
    'product',
    () => "Updated a product's package groups",
  ),
  rule(
    'POST',
    /^\/products\/[^/]+\/regions$/,
    'CATALOG',
    'product.region_added',
    'product',
    () => 'Added a region to a product',
  ),
  rule(
    'PUT',
    /^\/products\/[^/]+\/regions\/sort$/,
    'CATALOG',
    'product.regions_sorted',
    'product',
    () => "Reordered a product's regions",
  ),
  rule(
    'PATCH',
    /^\/products\/[^/]+\/regions\/[^/]+$/,
    'CATALOG',
    'product.region_updated',
    'product',
    () => 'Updated a product region',
  ),
  rule(
    'DELETE',
    /^\/products\/[^/]+\/regions\/[^/]+$/,
    'CATALOG',
    'product.region_removed',
    'product',
    () => 'Removed a region from a product',
  ),
  rule(
    'POST',
    /^\/products\/[^/]+\/regions\/[^/]+\/packages$/,
    'CATALOG',
    'package.created',
    'product',
    (l) => `Created ${named('package', l)}`,
  ),
  rule(
    'PUT',
    /^\/products\/[^/]+\/regions\/[^/]+\/packages\/sort$/,
    'CATALOG',
    'package.sorted',
    'product',
    () => 'Reordered packages',
  ),
  rule(
    'PATCH',
    /^\/products\/[^/]+\/packages\/[^/]+$/,
    'CATALOG',
    'package.updated',
    'product',
    (l) => `Updated ${named('package', l)}`,
  ),
  rule(
    'DELETE',
    /^\/products\/[^/]+\/packages\/[^/]+$/,
    'CATALOG',
    'package.deleted',
    'product',
    (l) => `Deleted ${named('package', l)}`,
  ),

  rule('POST', /^\/regions$/, 'CATALOG', 'region.created', 'region', (l) => `Created ${named('region', l)}`),
  rule(
    'PATCH',
    /^\/regions\/[^/]+$/,
    'CATALOG',
    'region.updated',
    'region',
    (l) => `Updated ${named('region', l)}`,
  ),
  rule(
    'DELETE',
    /^\/regions\/[^/]+$/,
    'CATALOG',
    'region.deleted',
    'region',
    (l) => `Deleted ${named('region', l)}`,
  ),

  rule(
    'POST',
    /^\/content-templates$/,
    'CATALOG',
    'template.created',
    'template',
    (l) => `Saved ${named('content template', l)}`,
  ),
  rule(
    'DELETE',
    /^\/content-templates\/[^/]+$/,
    'CATALOG',
    'template.deleted',
    'template',
    () => 'Deleted a content template',
  ),

  rule('POST', /^\/zones$/, 'SETTINGS', 'zone.created', 'zone', (l) => `Created ${named('zone', l)}`),
  rule('PATCH', /^\/zones\/[^/]+$/, 'SETTINGS', 'zone.updated', 'zone', (l) => `Updated ${named('zone', l)}`),
  rule(
    'DELETE',
    /^\/zones\/[^/]+$/,
    'SETTINGS',
    'zone.deleted',
    'zone',
    (l) => `Deleted ${named('zone', l)}`,
  ),

  rule(
    'PATCH',
    /^\/providers\/[^/]+$/,
    'PROVIDER',
    'provider.updated',
    'provider',
    (l) => `Updated ${named('provider', l)}`,
  ),
  rule(
    'POST',
    /^\/providers\/[^/]+\/sync$/,
    'PROVIDER',
    'provider.sync_started',
    'provider',
    (l) => `Started a sync of ${l || 'a provider'}`,
  ),

  rule('PUT', /^\/settings$/, 'SETTINGS', 'settings.updated', 'settings', () => 'Updated the store settings'),

  rule('POST', /^\/coupons$/, 'STORE', 'coupon.created', 'coupon', (l) => `Created ${named('coupon', l)}`),
  rule(
    'PATCH',
    /^\/coupons\/[^/]+$/,
    'STORE',
    'coupon.updated',
    'coupon',
    (l) => `Updated ${named('coupon', l)}`,
  ),
  rule('DELETE', /^\/coupons\/[^/]+$/, 'STORE', 'coupon.deleted', 'coupon', () => 'Deleted a coupon'),
  rule(
    'PATCH',
    /^\/reviews\/[^/]+$/,
    'STORE',
    'review.moderated',
    'review',
    (l) => `Marked a review ${l.toLowerCase()}`,
  ),
  rule('DELETE', /^\/reviews\/[^/]+$/, 'STORE', 'review.deleted', 'review', () => 'Deleted a review'),

  // A pixel runs its script in the store: who added or changed one is kept (its token never is, see clean)
  rule(
    'POST',
    /^\/tracking-pixels$/,
    'SETTINGS',
    'pixel.created',
    'pixel',
    (l) => `Added ${named('tracking pixel', l)}`,
  ),
  rule(
    'PATCH',
    /^\/tracking-pixels\/[^/]+$/,
    'SETTINGS',
    'pixel.updated',
    'pixel',
    (l) => `Updated ${named('tracking pixel', l)}`,
  ),
  rule(
    'DELETE',
    /^\/tracking-pixels\/[^/]+$/,
    'SETTINGS',
    'pixel.deleted',
    'pixel',
    () => 'Deleted a tracking pixel',
  ),

  rule('POST', /^\/avatars$/, 'STORE', 'avatar.created', 'avatar', () => 'Added an avatar'),
  rule('PUT', /^\/avatars\/sort$/, 'STORE', 'avatar.sorted', 'avatar', () => 'Reordered the avatars'),
  rule('PATCH', /^\/avatars\/[^/]+$/, 'STORE', 'avatar.updated', 'avatar', () => 'Updated an avatar'),
  rule('DELETE', /^\/avatars\/[^/]+$/, 'STORE', 'avatar.deleted', 'avatar', () => 'Deleted an avatar'),
  rule('POST', /^\/home-slides$/, 'STORE', 'slide.created', 'slide', () => 'Added a home slide'),
  rule('PUT', /^\/home-slides\/sort$/, 'STORE', 'slide.sorted', 'slide', () => 'Reordered the home slides'),
  rule('PATCH', /^\/home-slides\/[^/]+$/, 'STORE', 'slide.updated', 'slide', () => 'Updated a home slide'),
  rule('DELETE', /^\/home-slides\/[^/]+$/, 'STORE', 'slide.deleted', 'slide', () => 'Deleted a home slide'),
  rule(
    'PUT',
    /^\/home-page\/sections\/[a-z-]+$/,
    'STORE',
    'home.section_saved',
    'home',
    (key) => `Updated the home page section: ${key}`,
  ),
  rule('PUT', /^\/home-page\/seo$/, 'STORE', 'home.seo_saved', 'home', () => 'Updated the home page SEO'),
  rule('POST', /^\/home-page\/faqs$/, 'STORE', 'home.faq_created', 'faq', () => 'Added a home page question'),
  rule(
    'PUT',
    /^\/home-page\/faqs\/sort$/,
    'STORE',
    'home.faq_sorted',
    'faq',
    () => 'Reordered the home page questions',
  ),
  rule(
    'PATCH',
    /^\/home-page\/faqs\/[^/]+$/,
    'STORE',
    'home.faq_updated',
    'faq',
    () => 'Updated a home page question',
  ),
  rule(
    'DELETE',
    /^\/home-page\/faqs\/[^/]+$/,
    'STORE',
    'home.faq_deleted',
    'faq',
    () => 'Deleted a home page question',
  ),
  rule(
    'PUT',
    /^\/store-pages\/[a-z]+$/,
    'STORE',
    'page.updated',
    'page',
    (key) => `Updated the store page: ${key}`,
  ),

  rule('POST', /^\/users$/, 'CUSTOMER', 'user.created', 'user', (l) => `Created ${named('account', l)}`),
  rule('PATCH', /^\/users\/me$/, 'ACCOUNT', 'account.updated', 'user', () => 'Updated their own profile'),
  rule(
    'POST',
    /^\/users\/me\/password$/,
    'ACCOUNT',
    'account.password',
    'user',
    () => 'Changed their own password',
  ),
  rule(
    'PATCH',
    /^\/users\/[^/]+$/,
    'CUSTOMER',
    'user.updated',
    'user',
    (l) => `Updated ${named('account', l)}`,
  ),
  rule(
    'DELETE',
    /^\/users\/[^/]+$/,
    'CUSTOMER',
    'user.deleted',
    'user',
    (l) => `Deleted ${named('account', l)}`,
  ),
];

/** Never logged, whatever the field is nested in */
const SECRET = /pass|secret|token|key|code/i;

function clean(value: unknown, depth = 0): Prisma.InputJsonValue | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value.length > 300 ? `${value.slice(0, 300)}…` : value;
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (depth > 3) return '…';
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => clean(v, depth + 1));
  if (typeof value === 'object') {
    const out: Record<string, Prisma.InputJsonValue | null> = {};
    for (const [k, v] of Object.entries(value)) if (!SECRET.test(k)) out[k] = clean(v, depth + 1);
    return out as Prisma.InputJsonValue;
  }
  return null;
}

function labelOf(...sources: unknown[]) {
  for (const s of sources) {
    if (!s || typeof s !== 'object') continue;
    const o = s as Record<string, unknown>;
    // key: a store page (about, terms…)
    for (const k of ['nameEn', 'name', 'titleEn', 'email', 'code', 'slug', 'key', 'status']) {
      if (typeof o[k] === 'string' && o[k]) return o[k] as string;
    }
  }
  return '';
}

export const logAdminChanges: RequestHandler = (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  // The router also takes /Users/<id>/ for /users/<id>: compared the way it matches, so no change goes unlogged
  const path = req.path.toLowerCase().replace(/\/+$/, '');
  const found = RULES.find((r) => r.method === req.method && r.path.test(path));
  if (!found) return next();

  // What the API answered: the changed thing, with its name
  let answer: unknown;
  const json = res.json.bind(res);
  res.json = (body: unknown) => {
    answer = body;
    return json(body);
  };

  res.on('finish', () => {
    if (res.statusCode >= 400 || req.user?.role !== 'ADMIN') return;
    const label = labelOf(answer, req.body);
    const id = path.split('/')[2] ?? (answer as { id?: string } | undefined)?.id ?? '';
    const body = clean(req.body);
    // Blocking a customer and turning a provider off or on get their own line
    const active = (req.body as { isActive?: unknown } | undefined)?.isActive;
    const toggled = typeof active === 'boolean' ? active : null;
    const block =
      found.action === 'user.updated' && toggled !== null ? (toggled ? 'unblocked' : 'blocked') : null;
    const power =
      found.action === 'provider.updated' && toggled !== null
        ? toggled
          ? 'activated'
          : 'deactivated'
        : null;
    recordActivity({
      area: found.area,
      action: block ? `user.${block}` : power ? `provider.${power}` : found.action,
      level: block === 'blocked' || power === 'deactivated' ? 'WARNING' : 'INFO',
      message: block
        ? `${block === 'blocked' ? 'Blocked' : 'Unblocked'} ${named('account', label)}`
        : power
          ? `Turned ${power === 'activated' ? 'on' : 'off'} ${named('provider', label)}${power === 'deactivated' ? ': no syncs, orders or price comparison' : ''}`
          : found.message(label),
      target: id && !['sort', 'me'].includes(id) ? { type: found.targetType, id, label } : undefined,
      details: body && JSON.stringify(body).length <= 4000 ? { changes: body } : undefined,
    });
  });
  next();
};
