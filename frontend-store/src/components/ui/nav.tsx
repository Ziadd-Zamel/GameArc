import * as React from "react";
import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Slot } from "radix-ui";

/*
 * GameArc navigation links (from the old kit).
 *  - Nav: a list of section links, horizontal (a row that scrolls sideways) or vertical (an account
 *    side menu, with optional NavGroup titles). The current link is royal on a royal tint with
 *    aria-current="page". NavLink takes asChild for the router's Link, an icon and a count.
 *  - PrevNext: two cards that step to the previous and next item (guides, help articles). Each card is
 *    one link with a small kicker ("Previous") and the item's title; arrows follow the reading direction.
 */
function Nav({
  orientation = "horizontal",
  className,
  children,
  ...props
}: React.ComponentProps<"nav"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <nav
      data-slot="nav"
      data-orientation={orientation}
      className={cn("group/nav min-w-0", className)}
      {...props}
    >
      <ul
        className={cn(
          orientation === "horizontal"
            ? "flex gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            : "flex flex-col gap-4",
        )}
      >
        {children}
      </ul>
    </nav>
  );
}

/** A titled group of links inside a vertical Nav. */
function NavGroup({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-1">
      <p className="px-3.5 pb-0.5 text-[13px] font-semibold text-fg-muted">{title}</p>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </li>
  );
}

function NavLink({
  className,
  current,
  asChild,
  icon,
  count,
  children,
  ...props
}: React.ComponentProps<"a"> & {
  current?: boolean;
  asChild?: boolean;
  icon?: React.ReactNode;
  count?: number;
}) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <li className="flex-none group-data-[orientation=vertical]/nav:flex-auto">
      <Comp
        data-slot="nav-link"
        aria-current={current ? "page" : undefined}
        className={cn(
          "flex h-10 cursor-pointer items-center gap-2.5 rounded-full px-3.5 text-[15px] font-semibold whitespace-nowrap text-fg-body no-underline outline-none transition-colors duration-(--duration-fast) group-data-[orientation=vertical]/nav:h-11 group-data-[orientation=vertical]/nav:rounded-[12px] [&_svg]:size-[18px] [&_svg]:flex-none [&_svg]:stroke-[1.75]",
          "hover:bg-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
          "aria-[current=page]:bg-accent-subtle aria-[current=page]:text-accent-text",
          className,
        )}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {icon}
            <span className="min-w-0 flex-1 truncate">{children}</span>
            {count !== undefined ? (
              <span className="text-[13px] font-semibold text-fg-muted tabular-nums">{count}</span>
            ) : null}
          </>
        )}
      </Comp>
    </li>
  );
}

type PrevNextLink = { href: string; title: React.ReactNode; kicker: React.ReactNode };

/** Previous/next cards. Pass `renderLink` to use the router's Link. */
function PrevNext({
  prev,
  next,
  label,
  renderLink = (p) => <a {...p} />,
  className,
}: {
  prev?: PrevNextLink;
  next?: PrevNextLink;
  label: string;
  renderLink?: (p: React.ComponentProps<"a">) => React.ReactNode;
  className?: string;
}) {
  const card =
    "group/pn flex min-h-[68px] items-center gap-3 rounded-[16px] bg-surface px-4 py-3.5 no-underline shadow-[inset_0_0_0_1px_var(--card-edge)] outline-none transition-[box-shadow,background-color] duration-(--duration-fast) hover:bg-[#f8fafc] hover:shadow-[inset_0_0_0_1px_var(--border-control)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring dark:hover:bg-hover [&>svg]:size-5 [&>svg]:flex-none [&>svg]:text-accent-solid [&>svg]:rtl:-scale-x-100";
  const text = (l: PrevNextLink, end?: boolean) => (
    <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5", end && "text-end")}>
      <span className="text-[13px] font-medium text-fg-muted">{l.kicker}</span>
      <span className="truncate text-[15px] font-semibold text-fg-strong">{l.title}</span>
    </span>
  );
  return (
    <nav
      aria-label={label}
      className={cn("grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3", className)}
    >
      {prev ? (
        renderLink({
          href: prev.href,
          rel: "prev",
          className: card,
          children: (
            <>
              <ChevronLeftIcon aria-hidden />
              {text(prev)}
            </>
          ),
        })
      ) : (
        <span aria-hidden />
      )}
      {next
        ? renderLink({
            href: next.href,
            rel: "next",
            className: card,
            children: (
              <>
                {text(next, true)}
                <ChevronRightIcon aria-hidden />
              </>
            ),
          })
        : null}
    </nav>
  );
}

export { Nav, NavGroup, NavLink, PrevNext };
