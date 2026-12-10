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
  { name: "providers", href: `${DASHBOARD_PATH}/providers`, icon: Plug },
  {
    name: "catalog",
    icon: FolderTree,
    children: [
      { name: "categories", href: `${DASHBOARD_PATH}/categories` },
      { name: "regions", href: `${DASHBOARD_PATH}/regions` },
      { name: "compare", href: `${DASHBOARD_PATH}/compare` },
      { name: "products", href: `${DASHBOARD_PATH}/products` },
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
      href: `${DASHBOARD_PATH}/pages/${key}`,
    })),
  },
  { name: "orders", href: `${DASHBOARD_PATH}/orders`, icon: ShoppingBag },
  { name: "customers", href: `${DASHBOARD_PATH}/customers`, icon: Users },
  { name: "zones", href: `${DASHBOARD_PATH}/zones`, icon: Globe },
  { name: "wallets", icon: Wallet },
  { name: "activity", href: `${DASHBOARD_PATH}/activity`, icon: ScrollText },
  { name: "settings", href: `${DASHBOARD_PATH}/settings`, icon: Settings },
];

// Used where an icon is needed for a leaf (e.g. collapsed tooltips)
export const FALLBACK_ICON = Package;
