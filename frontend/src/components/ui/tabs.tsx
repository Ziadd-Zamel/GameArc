"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { motion, LayoutGroup } from "framer-motion";

type TabsVariant = "pill" | "line";

const TabsContext = React.createContext<{
  value: string | undefined;
  layoutId: string;
  variant: TabsVariant;
}>({ value: undefined, layoutId: "tabs-indicator", variant: "pill" });

/**
 * GameArc tabs.
 * pill (default): a quiet track; the open tab is a lime pill that slides between tabs, like the open sidebar item.
 * line: tabs on a hairline; the open tab gets a short lime arc under it. For tabs inside a card.
 */

function Tabs({
  className,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant = "pill",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: TabsVariant }) {
  const locale = useLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";
  const [internalValue, setInternalValue] = React.useState(
    controlledValue ?? defaultValue ?? "",
  );
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;
  const layoutId = `tabs-${React.useId().replace(/:/g, "")}`;

  const handleValueChange = React.useCallback(
    (v: string) => {
      if (!isControlled) setInternalValue(v);
      onValueChange?.(v);
    },
    [isControlled, onValueChange],
  );

  return (
    <TabsContext.Provider value={{ value, layoutId, variant }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        data-variant={variant}
        dir={dir}
        className={cn("flex flex-col gap-2", className)}
        {...(isControlled
          ? { value: controlledValue }
          : { defaultValue: defaultValue ?? "" })}
        onValueChange={handleValueChange}
        {...props}
      />
    </TabsContext.Provider>
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  const { variant } = React.useContext(TabsContext);
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        variant === "pill"
          ? "inline-flex h-11 w-fit items-center gap-1 rounded-full bg-surface-neutral p-1"
          : "flex w-full items-end gap-6 border-b border-border-default",
        className,
      )}
      {...props}
    />
  );
}

interface TabsTriggerProps extends React.ComponentProps<
  typeof TabsPrimitive.Trigger
> {
  indicatorClassName?: string;
}

function TabsTrigger({
  className,
  value,
  children,
  indicatorClassName,
  ...props
}: TabsTriggerProps) {
  const { value: activeValue, layoutId, variant } = React.useContext(TabsContext);
  const isActive = activeValue === value;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-sm font-medium text-weaker transition-colors hover:text-strong disabled:cursor-not-allowed disabled:text-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variant === "pill"
          ? "h-9 rounded-full px-4 data-[state=active]:font-semibold data-[state=active]:text-on-cta"
          : "h-11 px-0.5 data-[state=active]:font-semibold data-[state=active]:text-strong",
        className,
      )}
      {...props}
    >
      <LayoutGroup>
        {isActive && (
          <motion.div
            layoutId={layoutId}
            className={cn(
              variant === "pill"
                ? "absolute inset-0 z-0 rounded-full bg-cta"
                : "absolute inset-x-0 -bottom-px z-0 h-[3px] rounded-t-full bg-cta",
              indicatorClassName,
              indicatorClassName?.includes("bg-transparent") &&
                "bg-transparent shadow-none dark:bg-transparent dark:shadow-none  dark:hidden",
              indicatorClassName?.includes("hidden") && "hidden",
            )}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
        <span className="relative z-10 flex items-center justify-center gap-1.5">
          {children}
        </span>
      </LayoutGroup>
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
