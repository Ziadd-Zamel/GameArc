/*
 * What the customer chose on a product page, carried to /checkout: the product, the package, the quantity and the
 * account fields (Player ID…). Kept in this tab's sessionStorage, never in the address, and only for an hour, so an
 * old choice never comes back days later. Prices are not kept: checkout reads them again from the API and the
 * server prices the order itself.
 */
export type PurchaseDraft = {
  slug: string;
  packageId: string;
  quantity: number;
  fields: CheckoutFieldValues;
  /** The listId from GET /orders/servers, when the server was picked from that list */
  serverListId?: string;
  savedAt: number;
};

export const DRAFT_KEY = "ga_purchase";
const MAX_AGE_MS = 60 * 60_000;

export function saveDraft(draft: Omit<PurchaseDraft, "savedAt">) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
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
      (d.serverListId === undefined || typeof d.serverListId === "string");
    return fresh && valid ? (d as PurchaseDraft) : null;
  } catch {
    return null;
  }
}

/** The stored text of the saved choice (null when there is none or storage is blocked) */
export function readDraftText() {
  try {
    return sessionStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage blocked: nothing was kept
  }
}
