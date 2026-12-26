import { CreditCard, Gamepad2, Gift, House } from "lucide-react";

/** The store's pages, for the header row and the phones' tab bar. Gift games only while there are some on sale */
export const STORE_LINKS = [
  { href: "/", key: "home", icon: House },
  { href: "/top-ups", key: "topups", icon: Gamepad2 },
  { href: "/gift-cards", key: "giftCards", icon: CreditCard },
  { href: "/gift-games", key: "giftGames", icon: Gift },
] as const;

export const storeLinks = (games: boolean) => STORE_LINKS.filter((l) => games || l.key !== "giftGames");

export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
