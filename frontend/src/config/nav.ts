import type { LucideIcon } from "lucide-react";
import { FolderTree, Globe, LayoutDashboard, Package, Plug, Settings, ShoppingBag, Users, Wallet } from "lucide-react";

/**
 * Sidebar items. `name` is a key in the "Sidebar" messages.
 * Items without `href` are modules not built yet: they show with a "Soon" badge.
 * Add `permission` once the API exposes per-module permissions.
 */
export type NavLeaf = { name: string; href?: string };
export type NavItem = NavLeaf & { icon: LucideIcon; children?: NavLeaf[] };

export const NAV_ITEMS: NavItem[] = [
  { name: "overview", href: "/", icon: LayoutDashboard },
  { name: "providers", href: "/providers", icon: Plug },
  {
    name: "catalog",
    icon: FolderTree,
    children: [
      { name: "categories", href: "/categories" },
      { name: "regions", href: "/regions" },
      { name: "compare", href: "/compare" },
      { name: "products", href: "/products" },
    ],
  },
  { name: "orders", href: "/orders", icon: ShoppingBag },
  { name: "customers", href: "/customers", icon: Users },
  { name: "zones", href: "/zones", icon: Globe },
  { name: "wallets", icon: Wallet },
  { name: "settings", href: "/settings", icon: Settings },
];

// Used where an icon is needed for a leaf (e.g. collapsed tooltips)
export const FALLBACK_ICON = Package;
