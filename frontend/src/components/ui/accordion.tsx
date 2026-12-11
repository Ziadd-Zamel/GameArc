"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

/**
 * GameArc accordion: soft filled rows with no outlines, numbered 01, 02… in royal blue
 * (the brand guide's numbered-section style). Pass numbered={false} where numbers mean nothing.
 */
function Accordion({
  className,
  numbered = true,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & { numbered?: boolean }) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-numbered={numbered}
      className={cn("group/accordion flex flex-col gap-2 [counter-reset:ga-acc]", className)}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "overflow-hidden rounded-lg bg-surface-neutral transition-colors [counter-increment:ga-acc]",
        className,
      )}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex w-full font-sans">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/trigger flex flex-1 cursor-pointer items-center gap-3.5 px-4 py-3.5 text-start text-[15px] font-semibold text-strong outline-none",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500",
          "disabled:cursor-not-allowed disabled:text-disabled",
          // Number badge: 01, 02…
          "before:w-6 before:shrink-0 before:font-heading before:text-sm before:font-bold before:text-brand-primary before:content-[counter(ga-acc,decimal-leading-zero)]",
          "group-data-[numbered=false]/accordion:before:hidden",
          className,
        )}
        {...props}
      >
        <span className="flex-1">{children}</span>
        <ChevronDownIcon
          aria-hidden
          className="size-4 shrink-0 text-weaker transition-transform duration-200 group-hover/trigger:text-strong group-data-[state=open]/trigger:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  forceMount,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      forceMount={forceMount}
      className={cn(
        "data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm",
        // Keep closed answers in the DOM for SEO without showing them
        forceMount && "data-[state=closed]:h-0 data-[state=closed]:animate-none",
      )}
      {...props}
    >
      {/* Lines up with the question text, past the number badge */}
      <div
        className={cn(
          "px-4 pb-4 leading-7 text-weak group-data-[numbered=true]/accordion:ps-[3.375rem]",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
