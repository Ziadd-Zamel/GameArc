import { productPath } from "@/lib/utils/product-path";
import { track } from "@/lib/tracking/client";

/*
 * What the customer chose on each product page (one choice per product, the newest first), carried to /checkout: the product, the package, the quantity and the
 * account fields (Player ID…). Kept in this browser's localStorage, never in the address, and only for an hour, so an
 * old choice never comes back days later. Not sessionStorage: a password reset link opens a new tab, and the customer
 * must find the order there too. Signing out removes it. Prices are not kept: checkout reads them again from the API and the
 * server prices the order itself.
 * A game account password (login top-ups) is never written to storage: it stays in this page's memory only, for
 * the same product and package, and is gone on a reload or in a new tab (checkout then asks for it again).
 */
export type PurchaseDraft = {
  slug: string;
  /** The product's name, for the "continue your order" strip (components/features/order/resume-order) */
  name?: string;
  /** The product's square picture and the package's name, for the same strip (shown only, never sent) */
  image?: string;
  packageName?: string;
  packageId: string;
  quantity: number;
  fields: CheckoutFieldValues;
  /** The account's name in the game, when the Player ID was checked and found (shown only, never sent) */
  playerName?: string;
  /** The listId from GET /orders/servers, when the server was picked from that list */
  serverListId?: string;
  /** That server's name in the list (shown only, never sent) */
  serverName?: string;
  /** The unpaid order already made from this choice: paying again pays it, instead of making another */
  orderId?: string;
  /** An unpaid order the customer went back and changed: cancelled when the new one is placed */
  replaces?: string;
  /** The discount code the customer entered at checkout */
  couponCode?: string;
  savedAt: number;
};

export const DRAFT_KEY = "ga_purchase";
const MAX_AGE_MS = 60 * 60_000;
const MAX_KEPT = 5;

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

/** For useSyncExternalStore: tells when the saved choice changes, in this tab or another */
export function subscribeDraft(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === DRAFT_KEY || e.key === null) listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/*
 * The choice was just saved and the checkout is opening: "continue your order" stays hidden, or it would flash on
 * the page being left. The next page ends it.
 */
let leaving = false;
export const isLeaving = () => leaving;
export function endLeaving() {
  if (!leaving) return;
  leaving = false;
  changed();
}

/** The checkout of one choice */
export const checkoutHref = (slug: string) => `/checkout?product=${encodeURIComponent(slug)}`;

/** Where an unfinished order continues, or null when there is none: the first stop after signing in */
export function resumeHref() {
  const draft = parseDraft(readDraftText());
  return draft ? checkoutHref(draft.slug) : null;
}

let secret: { slug: string; packageId: string; password: string } | null = null;

/** Saves a product's choice as the newest, in place of its older one. False when storage is blocked */
function keep(draft: Omit<PurchaseDraft, "savedAt">) {
  const others = readDrafts(readDraftText()).filter((d) => d.slug !== draft.slug);
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify([{ ...draft, savedAt: Date.now() }, ...others].slice(0, MAX_KEPT)),
    );
    return true;
  } catch {
    return false;
  }
}

/** The unpaid order a product's saved choice already made, cancelled when a changed choice is ordered */
function unpaidOrder(slug: string) {
  const before = parseDraft(readDraftText(), slug);
  const replaces = before?.orderId ?? before?.replaces;
  return {
    ...(replaces ? { replaces } : {}),
    // Editing the order keeps the code
    ...(before?.couponCode ? { couponCode: before.couponCode } : {}),
  };
}

/** Changes one product's saved choice in place */
function change(slug: string, edit: (draft: PurchaseDraft) => void) {
  const drafts = readDrafts(readDraftText());
  const draft = drafts.find((d) => d.slug === slug);
  if (!draft) return;
  edit(draft);
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
    changed();
  } catch {
    // Storage blocked: the account's order list still leads back to the order
  }
}

/** Keeps the discount code entered at checkout with the choice; null takes it off */
export function setDraftCoupon(slug: string, code: string | null) {
  change(slug, (draft) => {
    delete draft.couponCode;
    if (code) draft.couponCode = code;
  });
}

export function saveDraft(draft: Omit<PurchaseDraft, "savedAt">, price?: number) {
  const { PASSWORD, ...fields } = draft.fields;
  // Only the product and package go to the visit log, never the account fields
  track({ type: "BEGIN_CHECKOUT", productSlug: draft.slug, packageId: draft.packageId, value: price });
  secret = PASSWORD ? { slug: draft.slug, packageId: draft.packageId, password: PASSWORD } : null;
  if (!keep({ ...draft, fields, ...unpaidOrder(draft.slug) })) return false;
  leaving = true;
  changed();
  return true;
}

/** Ties a product's saved choice to the unpaid order made from it, or unties it (null: that order is gone) */
export function setDraftOrder(slug: string, orderId: string | null) {
  change(slug, (draft) => {
    delete draft.orderId;
    delete draft.replaces;
    if (orderId) draft.orderId = orderId;
  });
}

/** An order's product, package and account as a choice, never its password. Null when it is no longer sold */
function choiceOf(o: MyOrder) {
  if (!o.productSlug || !o.packageId) return null;
  const { productSlug: slug, packageId, productName: name, packageName, quantity } = o;
  const fields = { ...o.fields };
  delete fields.PASSWORD;
  return { slug, name, image: o.productImageUrl ?? undefined, packageName, packageId, quantity, fields };
}

/** Puts an unpaid order from the account's list back in the checkout. Null when its product is no longer sold */
export function continueOrder(o: MyOrder) {
  const choice = o.status === "PENDING_PAYMENT" ? choiceOf(o) : null;
  if (!choice) return null;
  return {
    href: checkoutHref(choice.slug),
    save: () => {
      secret = null;
      if (!keep({ ...choice, orderId: o.id })) return;
      leaving = true;
      changed();
    },
  };
}

/** A finished order bought again: its product page, with the same package and account filled in */
export function buyAgain(o: MyOrder) {
  const choice = ["COMPLETED", "CANCELED", "REFUNDED"].includes(o.status) ? choiceOf(o) : null;
  if (!choice) return null;
  return {
    href: productPath(o.kind, choice.slug),
    save: () => {
      secret = null;
      if (keep({ ...choice, ...unpaidOrder(choice.slug) })) changed();
    },
  };
}

/** The saved choices from their stored text, newest first, without broken ones or ones older than an hour */
function readDrafts(raw: string | null): PurchaseDraft[] {
  if (!raw) return [];
  try {
    const stored: unknown = JSON.parse(raw);
    // One choice alone: saved by the store before it kept one per product
    return (Array.isArray(stored) ? stored : [stored]).map(toDraft).filter((d) => d !== null);
  } catch {
    return [];
  }
}

/** A product's saved choice, or the newest of all without a slug. Null when there is none */
export function parseDraft(raw: string | null, slug?: string): PurchaseDraft | null {
  return readDrafts(raw).find((d) => !slug || d.slug === slug) ?? null;
}

function toDraft(d: Partial<PurchaseDraft> | null): PurchaseDraft | null {
  if (!d) return null;
  const fresh = typeof d.savedAt === "number" && Date.now() - d.savedAt < MAX_AGE_MS;
  const fields = d.fields;
  const valid =
    typeof d.slug === "string" &&
    typeof d.packageId === "string" &&
    Number.isInteger(d.quantity) &&
    (d.quantity ?? 0) >= 1 &&
    typeof fields === "object" &&
    fields !== null &&
    Object.values(fields).every((v) => typeof v === "string") &&
    [d.name, d.image, d.packageName, d.serverListId, d.serverName, d.orderId, d.replaces, d.couponCode].every(
      (v) => v === undefined || typeof v === "string",
    );
  if (!fresh || !valid) return null;
  // A password from an older copy of the store is never read back from storage
  const kept: CheckoutFieldValues = { ...(fields as CheckoutFieldValues) };
  delete kept.PASSWORD;
  return { ...(d as PurchaseDraft), fields: kept };
}

/** The stored text of the saved choice (null when there is none or storage is blocked) */
export function readDraftText() {
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

/** The draft with the password typed on the product page, when this page still holds it for the same choice */
export function withPassword(draft: PurchaseDraft | null): PurchaseDraft | null {
  if (!draft || !secret || secret.slug !== draft.slug || secret.packageId !== draft.packageId) return draft;
  return { ...draft, fields: { ...draft.fields, PASSWORD: secret.password } };
}

/** Drops the password from memory (once the order is placed) */
export function forgetPassword() {
  secret = null;
}

/** The choice behind a paid order has done its job; the other products' choices stay */
export function clearOrderDraft(orderId: string) {
  const drafts = readDrafts(readDraftText());
  const left = drafts.filter((d) => d.orderId !== orderId);
  if (left.length === drafts.length) return;
  secret = null;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(left));
    changed();
  } catch {
    // Storage blocked
  }
}

/** Forgets every saved choice */
export function clearDraft() {
  secret = null;
  try {
    localStorage.removeItem(DRAFT_KEY);
    changed();
  } catch {
    // Storage blocked: nothing was kept
  }
}
