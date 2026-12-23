"use client";

import * as React from "react";
import { cn } from "cn";
import { Slider as SliderPrimitive } from "radix-ui";

/*
 * GameArc range slider: the shadcn/ui Slider restyled to the old kit. A 6px track, a royal range and
 * 22px white thumbs with a royal ring (44px touch target). Keyboard: arrows, Page Up/Down, Home/End;
 * direction aware. Name each thumb with `thumbLabels` (e.g. "Minimum price", "Maximum price").
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & { thumbLabels?: string[] }) {
  const values = Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max];

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex h-7 w-full touch-none items-center select-none data-disabled:opacity-55",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-1.5 grow rounded-full bg-[#dde4ee] dark:bg-pressed"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full rounded-full bg-accent-solid"
        />
      </SliderPrimitive.Track>
      {values.map((_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={thumbLabels?.[index]}
          className="relative block size-[22px] cursor-grab rounded-full bg-white shadow-[inset_0_0_0_2px_var(--accent-solid),0_1px_3px_rgb(11_31_61/0.2)] outline-none before:absolute before:-inset-[11px] before:rounded-full focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-focus-ring active:cursor-grabbing data-disabled:cursor-not-allowed"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
