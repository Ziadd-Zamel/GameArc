/*
 * A package clicked outside its product's page (the top-ups banner): the product page opens with it chosen. Kept in this
 * tab's memory for that one visit only, so the address stays the product's own and nothing is stored.
 */
let picked: { slug: string; packageId: string } | null = null;

export function pickPackage(slug: string, packageId: string) {
  picked = { slug, packageId };
}

export const pickedPackage = (slug: string) => (picked?.slug === slug ? picked.packageId : null);

export function forgetPickedPackage() {
  picked = null;
}
