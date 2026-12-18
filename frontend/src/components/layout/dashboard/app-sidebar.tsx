"use client";

import { useLocale } from "next-intl";
import BrandLogo from "@/components/shared/brand-logo";
import { Sidebar, SidebarContent, SidebarHeader, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { NAV_ITEMS } from "@/config/nav";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { NavMain } from "./nav-main";
import { DASHBOARD_PATH } from "@/config/routes";

export function AppSidebar() {
  const locale = useLocale();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    // border-e sits on the content side in both directions
    <Sidebar
      side={isRtl(locale) ? "right" : "left"}
      collapsible="icon"
      className="border-e border-sidebar-border"
    >
      {/* Brand: same height and bottom border as the page header, so the two line up */}
      <SidebarHeader className="h-16 shrink-0 justify-center border-b border-sidebar-border px-5 py-0">
        <Link
          href={DASHBOARD_PATH}
          aria-label="GameArc"
          className={cn("flex items-center gap-2.5", collapsed && "justify-center")}
        >
          <BrandLogo variant="icon" priority className="w-10 shrink-0" />
          {!collapsed && <BrandLogo variant="wordmark" priority className="w-[140px]" />}
        </Link>
      </SidebarHeader>
      <SidebarContent className="scrollbar-thin py-4">
        <NavMain items={NAV_ITEMS} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
