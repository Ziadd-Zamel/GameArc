import type { StorePageKey } from '@prisma/client';
import sanitizeHtml from 'sanitize-html';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/api-error';
import { PAGE_KEYS, type PageKey, type SavePageBody } from './store-pages.schema';

const toEnum = (key: PageKey) => key.toUpperCase() as StorePageKey;

const pageSelect = {
  key: true,
  contentEn: true,
  contentAr: true,
  metaTitleEn: true,
  metaTitleAr: true,
  metaDescriptionEn: true,
  metaDescriptionAr: true,
  updatedAt: true,
} as const;

/**
 * The editor's HTML, down to what a text page needs. The store shows it as HTML, so anything that could run
 * (scripts, event handlers, javascript: links, iframes, styles beyond text alignment) is removed here.
 */
export function cleanHtml(html: string | null | undefined): string | null {
  if (!html) return null;
  const clean = sanitizeHtml(html, {
    allowedTags: [
      'p',
      'br',
      'h2',
      'h3',
      'h4',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'sub',
      'sup',
      'span',
      'ul',
      'ol',
      'li',
      'a',
      'blockquote',
      'hr',
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ],
    allowedAttributes: {
      '*': ['dir', 'lang', 'style'],
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
    },
    allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/] } },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    allowProtocolRelative: false,
    // A link that opens a new tab can't reach back into the store page
    transformTags: {
      // No h1: the store page has its own (the page title)
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs:
          attribs.target === '_blank'
            ? { ...attribs, rel: 'noopener noreferrer' }
            : { ...attribs, target: '', rel: '' },
      }),
    },
    // Pictures only from a full web address
    exclusiveFilter: (frame) => frame.tag === 'img' && !/^https?:\/\//i.test(frame.attribs.src ?? ''),
  })
    .replace(/ (target|rel)=""/g, '')
    .trim();
  // Only empty paragraphs left: no text
  return clean.replace(/<p[^>]*>(\s|&nbsp;|<br \/>)*<\/p>/g, '').trim() ? clean : null;
}

/** Dashboard: every page, with whether it has text yet */
export async function list() {
  const rows = await prisma.storePage.findMany({ select: pageSelect });
  return PAGE_KEYS.map((key) => {
    const row = rows.find((r) => r.key === toEnum(key));
    return {
      key,
      hasEn: Boolean(row?.contentEn),
      hasAr: Boolean(row?.contentAr),
      updatedAt: row?.updatedAt ?? null,
    };
  });
}

/** Dashboard: one page to edit (empty when never saved) */
export async function get(key: PageKey) {
  const row = await prisma.storePage.findUnique({ where: { key: toEnum(key) }, select: pageSelect });
  return {
    key,
    contentEn: row?.contentEn ?? null,
    contentAr: row?.contentAr ?? null,
    metaTitleEn: row?.metaTitleEn ?? null,
    metaTitleAr: row?.metaTitleAr ?? null,
    metaDescriptionEn: row?.metaDescriptionEn ?? null,
    metaDescriptionAr: row?.metaDescriptionAr ?? null,
    updatedAt: row?.updatedAt ?? null,
  };
}

export async function save(key: PageKey, body: SavePageBody) {
  const data = {
    ...body,
    ...('contentEn' in body && { contentEn: cleanHtml(body.contentEn) }),
    ...('contentAr' in body && { contentAr: cleanHtml(body.contentAr) }),
  };
  await prisma.storePage.upsert({
    where: { key: toEnum(key) },
    create: { key: toEnum(key), ...data },
    update: data,
  });
  return get(key);
}

/** Store: a page that has text in either language */
export async function publicPage(key: PageKey) {
  const page = await get(key);
  if (!page.contentEn && !page.contentAr) throw ApiError.notFound('Page not found');
  return page;
}

/** Store: the pages that have text, for the footer links */
/** Pages with content and when each last changed, for the sitemap */
export async function publishedPages() {
  const rows = await prisma.storePage.findMany({
    where: { OR: [{ contentEn: { not: null } }, { contentAr: { not: null } }] },
    select: { key: true, updatedAt: true },
  });
  return PAGE_KEYS.flatMap((key) => {
    const row = rows.find((r) => r.key === toEnum(key));
    return row ? [{ key, updatedAt: row.updatedAt }] : [];
  });
}

export async function publishedKeys(): Promise<PageKey[]> {
  const rows = await prisma.storePage.findMany({
    where: { OR: [{ contentEn: { not: null } }, { contentAr: { not: null } }] },
    select: { key: true },
  });
  return PAGE_KEYS.filter((key) => rows.some((r) => r.key === toEnum(key)));
}
