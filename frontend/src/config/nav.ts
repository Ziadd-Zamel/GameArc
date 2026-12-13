import type { LucideIcon } from "lucide-react";
import {
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  Package,
  Plug,
  ScrollText,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { DASHBOARD_PATH } from "@/config/routes";

/**
 * Sidebar items. `name` is a key in the "Sidebar" messages.
 * Items without `href` are modules not built yet: they show with a "Soon" badge.
 * Add `permission` once the API exposes per-module permissions.
 */
export type NavLeaf = { name: string; href?: string };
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
  {
    name: "pages",
    icon: FileText,
    children: [
      "home",
      "store",
      "about",
      "terms",
      "privacy",
      "refund",
      "delivery",
      "contact",
      "avatars",
    ].map((key) => ({
      name: `page_${key}`,
      href: `/pages/${key}`,
    })),
  },
  { name: "orders", href: `/orders`, icon: ShoppingBag },
  { name: "customers", href: `/customers`, icon: Users },
  { name: "zones", href: `/zones`, icon: Globe },
  { name: "wallets", icon: Wallet },
  { name: "activity", href: `/activity`, icon: ScrollText },
  { name: "settings", href: `/settings`, icon: Settings },
];

// Used where an icon is needed for a leaf (e.g. collapsed tooltips)
export const FALLBACK_ICON = Package;
