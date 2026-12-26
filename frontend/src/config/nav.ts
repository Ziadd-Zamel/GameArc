import type { LucideIcon } from "lucide-react";
import {
  Gamepad2,
  ChartNoAxesCombined,
  CreditCard,
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  Package,
  Plug,
  ScrollText,
  Settings,
  ShoppingBag,
  Star,
  TicketPercent,
  Users,
  Wallet,
} from "lucide-react";
import { DASHBOARD_PATH } from "@/config/routes";

/**
 * Sidebar items. `name` is a key in the "Sidebar" messages.
 * Items without `href` are modules not built yet: they show with a "Soon" badge.
 * Add `permission` once the API exposes per-module permissions (every admin has all of them today,
 * e.g. analytics:read for Analytics).
 * `exact` marks a leaf that is only active on its own path, not on the paths under it.
 */
export type NavLeaf = { name: string; href?: string; exact?: boolean };
export type NavItem = NavLeaf & { icon: LucideIcon; children?: NavLeaf[] };

export const NAV_ITEMS: NavItem[] = [
  { name: "overview", href: DASHBOARD_PATH, icon: LayoutDashboard },
  { name: "providers", href: `/providers`, icon: Plug },
  {
    name: "catalog",
    icon: FolderTree,
    children: [
      { name: "categories", href: `/categories` },
      { name: "regions", href: `/regions` },
      { name: "compare", href: `/compare` },
      { name: "products", href: `/products` },
    ],
  },
  { name: "steam_games", href: `/steam-games`, icon: Gamepad2 },
  {
    name: "pages",
    icon: FileText,
    children: ["home", "store", "about", "terms", "privacy", "refund", "delivery", "contact", "avatars"].map(
      (key) => ({
        name: `page_${key}`,
        href: `/pages/${key}`,
      }),
    ),
  },
  { name: "orders", href: `/orders`, icon: ShoppingBag },
  { name: "payments", href: `/payments`, icon: CreditCard },
  { name: "discounts", href: `/discounts`, icon: TicketPercent },
  { name: "reviews", href: `/reviews`, icon: Star },
  {
    name: "analytics",
    icon: ChartNoAxesCombined,
    children: [
      { name: "analytics_overview", href: `/analytics`, exact: true },
      { name: "analytics_products", href: `/analytics/products` },
      { name: "analytics_visitors", href: `/analytics/visitors` },
      { name: "analytics_pixels", href: `/analytics/pixels` },
    ],
  },
  { name: "customers", href: `/customers`, icon: Users },
  { name: "zones", href: `/zones`, icon: Globe },
  { name: "wallets", icon: Wallet },
  { name: "activity", href: `/activity`, icon: ScrollText },
  { name: "settings", href: `/settings`, icon: Settings },
];

// Used where an icon is needed for a leaf (e.g. collapsed tooltips)
export const FALLBACK_ICON = Package;
