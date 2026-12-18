import * as React from "react";
import { cn } from "cn";

/*
 * PlayerIdSteps (product page): how to find the player ID in the game, as numbered steps (navy number
 * circles), with an optional note on the ID's format on a lime tint. The steps come from the product's
 * data: never write them for a game without its real instructions. Never ask for a game password.
 */
function PlayerIdSteps({
  steps,
  note,
  className,
}: {
  steps: React.ReactNode[];
  note?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ol className="flex flex-col gap-2.5 [counter-reset:step]">
        {steps.map((s, i) => (
          <li
            key={i}
            className="relative flex gap-3 text-[15px] leading-[1.6] text-fg-body [counter-increment:step] before:grid before:size-6 before:flex-none before:place-items-center before:rounded-full before:bg-navy before:text-[13px] before:font-bold before:text-white before:content-[counter(step)] dark:before:bg-fg-strong dark:before:text-page"
          >
            <span className="min-w-0 pt-px">{s}</span>
          </li>
        ))}
      </ol>
      {note ? (
        <p className="rounded-[12px] bg-lime-subtle px-3.5 py-2.5 text-[14px] leading-[1.6] text-lime-text">
          {note}
        </p>
      ) : null}
    </div>
  );
}

export { PlayerIdSteps };
