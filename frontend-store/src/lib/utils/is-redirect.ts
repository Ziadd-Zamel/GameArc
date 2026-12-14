/** A category or product slug that changed: `redirect` holds the new slug (send a permanent redirect there) */
export function isRedirect(value: object): value is StoreRedirect {
  return "redirect" in value;
}
