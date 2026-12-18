import * as React from "react";
import { cn } from "cn";

/*
 * GameArc input: the shadcn/ui Input restyled to the approved GameArc inputs (v4).
 * A white pill with no resting edge, meant for a tinted panel (bg-field-panel). Hover darkens the edge,
 * focus is a clean 2px royal edge, invalid (aria-invalid) is a red edge, disabled fades the whole field,
 * read-only is information: no fill change, dashed edge.
 * Sizes follow the buttons: 44 by default; wrap fields in data-field-size="md" (40) or "sm" (32).
 * `data-force="hover" | "focus"` shows a state without interacting (review only).
 */

/** Shape and size shared by every single-line field (input, input group, select trigger). */
const fieldShape = [
  "flex w-full min-w-0 items-center rounded-full bg-field text-fg-strong outline-none",
  "transition-[box-shadow,background-color,opacity] duration-(--duration-fast) ease-[cubic-bezier(0.2,0.8,0.2,1)]",
  "h-11 gap-2.5 px-5 text-[16px]",
  "in-data-[field-size=md]:h-10 in-data-[field-size=md]:px-[18px] in-data-[field-size=md]:text-[15px]",
  "in-data-[field-size=sm]:h-8 in-data-[field-size=sm]:px-3.5 in-data-[field-size=sm]:text-[14px]",
].join(" ");

/** The typed value and its placeholder. Free text (dir="auto") follows what is typed; while empty it follows the page. */
const fieldText =
  "font-medium leading-[1.4] placeholder:font-normal placeholder:text-field-placeholder placeholder-shown:text-ellipsis [&::-webkit-search-cancel-button]:appearance-none [[dir=rtl]_&[dir=auto]:placeholder-shown]:[direction:rtl]";

/** States of a field that is itself the control (input, textarea, select trigger). */
const fieldStates = [
  "is-hover:not-focus:not-aria-invalid:shadow-[inset_0_0_0_1px_var(--field-edge-hover)]",
  "focus:shadow-[inset_0_0_0_2px_var(--focus-ring)] data-[force=focus]:shadow-[inset_0_0_0_2px_var(--focus-ring)] data-[state=open]:shadow-[inset_0_0_0_2px_var(--focus-ring)]",
  "aria-invalid:shadow-[inset_0_0_0_1.5px_var(--danger)] aria-invalid:focus:shadow-[inset_0_0_0_2px_var(--danger)]",
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none",
].join(" ");

/** States of a field that wraps a control (input group): read from the control inside. */
const groupStates = [
  "hover:not-has-disabled:not-has-aria-invalid:not-has-focus:shadow-[inset_0_0_0_1px_var(--field-edge-hover)] data-[force=hover]:shadow-[inset_0_0_0_1px_var(--field-edge-hover)]",
  "has-[[data-slot=input-group-control]:focus]:shadow-[inset_0_0_0_2px_var(--focus-ring)] data-[force=focus]:shadow-[inset_0_0_0_2px_var(--focus-ring)]",
  "has-aria-invalid:shadow-[inset_0_0_0_1.5px_var(--danger)] has-[[aria-invalid=true]:focus]:shadow-[inset_0_0_0_2px_var(--danger)]",
  "has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed has-[[data-slot=input-group-control]:disabled]:opacity-55 has-[[data-slot=input-group-control]:disabled]:shadow-none *:disabled:cursor-not-allowed",
].join(" ");

/** Read-only value: white, dashed edge, wraps instead of cutting off. */
const readOnlyStates =
  "read-only:bg-surface read-only:shadow-none read-only:outline-1 read-only:-outline-offset-1 read-only:outline-[#b5bfcc] read-only:outline-dashed dark:read-only:outline-line-control read-only:focus:outline-2 read-only:focus:outline-solid read-only:focus:outline-focus-ring";

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input"> & { "data-force"?: "hover" | "focus" }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(fieldShape, fieldText, fieldStates, readOnlyStates, className)}
      {...props}
    />
  );
}

export { Input, fieldShape, fieldStates, fieldText, groupStates };
