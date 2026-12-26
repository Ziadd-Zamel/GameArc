import { toSpotlight } from "@/components/features/catalogue/to-spotlight";
import { getStoreProduct } from "@/lib/api/product.api";
import catchError from "@/lib/utils/catch-error";
import type { HeroGame } from "./topups-hero";

const PACKS = 4;

/** The banner's games with a few of their real packages. A game whose packages can't be read keeps its price only */
export async function toHeroGames(products: StoreProductCard[], picks: StoreProductCard[], locale: string) {
  const games = toSpotlight(products, picks, locale, true);
  return Promise.all(
    games.map(async (game): Promise<HeroGame> => {
      const slug = products.find((p) => p.id === game.id)!.slug;
      const [page] = await catchError(() => getStoreProduct(slug));
      const product = page && "product" in page ? page.product : null;
      return { ...game, slug, cover: product?.cardImageUrl ?? null, packs: product ? packsOf(product) : [] };
    }),
  );
}

/** The cheapest, the most asked for, the best value, then the next ones up; the last one is left out on phones */
function packsOf(product: StoreProduct): HeroGame["packs"] {
  const region = product.regions.find((r) => r.packages.some((p) => p.inStock));
  // The game's first group is its currency; memberships and passes need their own explanation
  const group = product.groups[0]?.id;
  const all = (region?.packages ?? [])
    .filter((p) => p.inStock && (!group || p.groupId === group))
    .sort((a, b) => Number(a.price) - Number(b.price));
  const first = [all[0], all.find((p) => p.badge), all.find((p) => p.bestValue)].filter(
    (p) => p !== undefined,
  );
  const chosen = [...new Set([...first, ...all])].slice(0, PACKS);
  const extra = chosen.length === PACKS ? chosen.at(-1) : undefined;
  return chosen
    .sort((a, b) => Number(a.price) - Number(b.price))
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price),
      image: p.imageUrl,
      badge: p.badge,
      best: p.bestValue,
      extra: p === extra,
    }));
}
