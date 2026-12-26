"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { NavItem, NavLeaf } from "@/config/nav";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { DASHBOARD_PATH } from "@/config/routes";

function isActive(pathname: string, href?: string, exact?: boolean) {
  if (!href) return false;
  if (href === DASHBOARD_PATH || exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const itemBase =
  "h-11 gap-3 rounded-xl px-3 text-[15px] font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&>svg]:size-5";
const itemActive =
  "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground";

function SoonBadge() {
  const t = useTranslations("Common");
  return (
    <span className="ms-auto rounded-full bg-sidebar-badge px-2 py-0.5 text-[11px] font-semibold text-sidebar-muted group-data-[collapsible=icon]:hidden">
      {t("soon")}
    </span>
  );
}

function Leaf({
  item,
  nested,
  siblings = [],
}: {
  item: NavLeaf & { icon?: NavItem["icon"] };
  nested?: boolean;
  siblings?: NavLeaf[];
}) {
  const t = useTranslations("Sidebar");
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  // Under another item's address (products/steam-games): only the closest one is lit
  const active =
    isActive(pathname, item.href, item.exact) &&
    !siblings.some((s) => s.href?.startsWith(`${item.href}/`) && isActive(pathname, s.href));
  const label = t(item.name);
  const Icon = item.icon;

  const content = (
    <>
      {Icon ? <Icon /> : null}
      <span className="truncate">{label}</span>
      {!item.href ? <SoonBadge /> : null}
    </>
  );

  if (nested) {
    return (
      <SidebarMenuSubItem>
        <SidebarMenuSubButton
          asChild={Boolean(item.href)}
          aria-disabled={!item.href}
          isActive={active}
          className={cn(
            "h-9 rounded-lg px-3 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            active && "text-sidebar-primary",
            !item.href && "opacity-70",
          )}
        >
          {item.href ? (
            <Link href={item.href}>{content}</Link>
          ) : (
            <span className="flex w-full items-center gap-2">{content}</span>
          )}
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild={Boolean(item.href)}
        tooltip={label}
        aria-disabled={!item.href}
        className={cn(itemBase, active && itemActive, !item.href && "cursor-default opacity-70")}
      >
        {item.href ? (
          <Link href={item.href} onClick={() => isMobile && setOpenMobile(false)}>
            {content}
          </Link>
        ) : (
          content
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function NavMain({ items }: { items: NavItem[] }) {
  const t = useTranslations("Sidebar");
  const pathname = usePathname();
  const { state, setOpen } = useSidebar();

  return (
    <SidebarGroup className="px-3">
      <SidebarMenu className="gap-1">
        {items.map((item) => {
          if (!item.children?.length) return <Leaf key={item.name} item={item} />;

          const childActive = item.children.some((c) => isActive(pathname, c.href));
          return (
            <Collapsible key={item.name} asChild defaultOpen={childActive} className="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={t(item.name)}
                    onClick={() => state === "collapsed" && setOpen(true)}
                    className={cn(itemBase, childActive && "text-sidebar-accent-foreground")}
                  >
                    <item.icon />
                    <span>{t(item.name)}</span>
                    <ChevronDown className="ms-auto size-4! transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden">
                  <SidebarMenuSub className="mx-0 ms-5 border-s border-sidebar-border px-2 py-1">
                    {item.children.map((child) => (
                      <Leaf key={child.name} item={child} nested siblings={item.children} />
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
