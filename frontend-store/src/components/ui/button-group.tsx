import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

import { Separator } from "@/components/ui/separator";

/*
 * GameArc button group: joined buttons inside one outline, fully rounded ends, hairline dividers.
 */
const buttonGroupVariants = cva(
  "group/button-group flex w-fit items-stretch rounded-full [&>[data-slot=button]]:border-line-control [&>[data-slot=button]]:shadow-none! [&>[data-slot=button]]:translate-y-0! *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-full [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "[&>*:not(:first-child)]:rounded-s-none [&>*:not(:first-child)]:border-s-line-subtle [&>*:not(:last-child)]:rounded-e-none [&>*:not(:last-child)]:border-e-0 [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-full!",
        vertical:
          "flex-col rounded-[20px] [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-line-subtle [&>*:not(:last-child)]:rounded-b-none [&>*:not(:last-child)]:border-b-0 [&>[data-slot]:first-child]:rounded-t-[20px] [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-[20px]!",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      className={cn(
        "flex items-center gap-2 rounded-full bg-sunken px-4 text-label text-fg-muted [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-line-subtle data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants };
