"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { motion, LayoutGroup } from "framer-motion";

const TabsContext = React.createContext<{
  value: string | undefined;
  layoutId: string;
}>({ value: undefined, layoutId: "tabs-indicator" });

function Tabs({
  className,
  defaultValue,
  value: controlledValue,
  onValueChange,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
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
    <TabsContext.Provider value={{ value, layoutId }}>
      <TabsPrimitive.Root
        data-slot="tabs"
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
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]",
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
  const { value: activeValue, layoutId } = React.useContext(TabsContext);
  const isActive = activeValue === value;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative data-[state=active]:bg-transparent cursor-pointer data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring  dark:data-[state=active]:bg-transparent text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <LayoutGroup>
        {isActive && (
          <motion.div
            layoutId={layoutId}
            className={cn(
              "absolute inset-0 z-0 rounded-md bg-background shadow-sm dark:bg-input/30",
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
