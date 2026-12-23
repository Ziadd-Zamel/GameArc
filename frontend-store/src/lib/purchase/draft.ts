import { track } from "@/lib/tracking/client";

/*
 * What the customer chose on a product page, carried to /checkout: the product, the package, the quantity and the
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
  savedAt: number;
};

export const DRAFT_KEY = "ga_purchase";
const MAX_AGE_MS = 60 * 60_000;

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

export function saveDraft(draft: Omit<PurchaseDraft, "savedAt">, price?: number) {
  const { PASSWORD, ...fields } = draft.fields;
  const before = parseDraft(readDraftText());
  const unpaid = before?.slug === draft.slug ? (before.orderId ?? before.replaces) : undefined;
  // Only the product and package go to the visit log, never the account fields
  track({ type: "BEGIN_CHECKOUT", productSlug: draft.slug, packageId: draft.packageId, value: price });
  secret = PASSWORD ? { slug: draft.slug, packageId: draft.packageId, password: PASSWORD } : null;
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ ...draft, fields, ...(unpaid && { replaces: unpaid }), savedAt: Date.now() }),
    );
    leaving = true;
    changed();
    return true;
  } catch {
    return false;
  }
}

/** Ties the saved choice to the unpaid order made from it, or unties it (null: that order is gone) */
export function setDraftOrder(orderId: string | null) {
  const draft = parseDraft(readDraftText());
  if (!draft) return;
  delete draft.orderId;
  delete draft.replaces;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, ...(orderId && { orderId }) }));
    changed();
  } catch {
    // Storage blocked: the account's order list still leads back to the order
  }
}

/** Puts an unpaid order from the account back in the checkout. Null when its product is no longer sold */
export function continueOrder(o: MyOrder) {
  if (o.status !== "PENDING_PAYMENT" || !o.productSlug || !o.packageId) return null;
  const { productSlug: slug, packageId, productName: name, packageName, quantity } = o;
  const image = o.productImageUrl ?? undefined;
  const fields = { ...o.fields };
  delete fields.PASSWORD;
  return {
    href: checkoutHref(slug),
    save: () => {
      secret = null;
      try {
        const draft: PurchaseDraft = {
          slug,
          name,
          image,
          packageName,
          packageId,
          quantity,
          fields,
          orderId: o.id,
          savedAt: Date.now(),
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        leaving = true;
        changed();
      } catch {
        // Storage blocked
      }
    },
  };
}

/** The saved choice from its stored text, or null when missing, broken or older than an hour */
export function parseDraft(raw: string | null): PurchaseDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<PurchaseDraft>;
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
      [d.name, d.image, d.packageName, d.serverListId, d.serverName, d.orderId, d.replaces].every(
        (v) => v === undefined || typeof v === "string",
      );
    if (!fresh || !valid) return null;
    // A password from an older copy of the store is never read back from storage
    const kept: CheckoutFieldValues = { ...(fields as CheckoutFieldValues) };
    delete kept.PASSWORD;
    return { ...(d as PurchaseDraft), fields: kept };
  } catch {
    return null;
  }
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

export function clearDraft() {
  secret = null;
  try {
    localStorage.removeItem(DRAFT_KEY);
    changed();
  } catch {
    // Storage blocked: nothing was kept
  }
}
