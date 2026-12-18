import * as React from "react";
import { cn } from "cn";
import { CheckIcon } from "lucide-react";

/*
 * GameArc progress through steps (from the old kit). One family, three looks:
 *  - StepIndicator: thin bars for a short flow ("Step 2 of 3" and the step's name above them).
 *  - Stepper: numbered marks joined by lines (checkout). Done steps are royal with a check, the current
 *    one navy with a soft halo, the rest outlined. It turns vertical on narrow screens.
 *  - Timeline: an order's history; done events teal with a check, the current one a royal ring.
 * The current step carries aria-current="step"; marks are decorative, the words carry the meaning.
 */
type State = "done" | "current" | "todo";
const stateOf = (i: number, current: number): State =>
  i < current ? "done" : i === current ? "current" : "todo";

/** `current` is 0-based. `label` is the visible line above the bars, like "Step 2 of 3: Payment". */
function StepIndicator({
  total,
  current,
  label,
  className,
}: {
  total: number;
  current: number;
  label: React.ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="step-indicator" className={cn("flex flex-col gap-2.5", className)}>
      <p className="text-[14px] font-bold text-fg-strong">{label}</p>
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-[#dde4ee] dark:bg-pressed",
              i < current && "bg-accent-solid dark:bg-accent-solid",
              i === current && "bg-navy dark:bg-fg-strong",
            )}
          />
        ))}
      </div>
    </div>
  );
}

type Step = { label: React.ReactNode; hint?: React.ReactNode };

/** `current` is 0-based; `doneLabel` is read out after finished steps ("completed"). */
function Stepper({
  steps,
  current,
  doneLabel,
  className,
}: {
  steps: Step[];
  current: number;
  doneLabel: string;
  className?: string;
}) {
  return (
    <ol data-slot="stepper" className={cn("flex max-[559px]:flex-col max-[559px]:gap-0", className)}>
      {steps.map((s, i) => {
        const st = stateOf(i, current);
        return (
          <li
            key={i}
            aria-current={st === "current" ? "step" : undefined}
            data-state={st}
            className="group/step relative flex flex-1 flex-col items-center gap-2 text-center max-[559px]:flex-row max-[559px]:items-start max-[559px]:gap-3 max-[559px]:pb-5 max-[559px]:text-start max-[559px]:last:pb-0"
          >
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute top-[15px] end-[calc(50%+22px)] h-0.5 w-[calc(100%-44px)] rounded-full bg-[#dde4ee] dark:bg-pressed max-[559px]:hidden",
                  st !== "todo" && "bg-accent-solid dark:bg-accent-solid",
                )}
              />
            ) : null}
            {i < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute top-9 start-[15px] hidden h-[calc(100%-40px)] w-0.5 rounded-full bg-[#dde4ee] dark:bg-pressed max-[559px]:block",
                  st === "done" && "bg-accent-solid dark:bg-accent-solid",
                )}
              />
            ) : null}
            <span
              aria-hidden
              className={cn(
                "relative grid size-8 flex-none place-items-center rounded-full text-[14px] font-bold tabular-nums",
                st === "todo" &&
                  "bg-surface text-fg-muted shadow-[inset_0_0_0_2px_#c3cbd6] dark:shadow-[inset_0_0_0_2px_var(--border-control)]",
                st === "done" && "bg-accent-solid text-white dark:text-page",
                st === "current" &&
                  "bg-navy text-white shadow-[0_0_0_4px_#dfe7f3] dark:bg-fg-strong dark:text-page dark:shadow-[0_0_0_4px_var(--accent-subtle)]",
              )}
            >
              {st === "done" ? <CheckIcon className="size-4 stroke-3" /> : i + 1}
            </span>
            <span className="flex flex-col gap-0.5 max-[559px]:pt-1">
              <span
                className={cn("text-[14px] font-bold", st === "todo" ? "text-fg-muted" : "text-fg-strong")}
              >
                {s.label}
                {st === "done" ? <span className="sr-only"> ({doneLabel})</span> : null}
              </span>
              {s.hint ? <span className="text-[13px] text-fg-muted">{s.hint}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Event = { title: React.ReactNode; time?: React.ReactNode; description?: React.ReactNode; state: State };

function Timeline({ events, className }: { events: Event[]; className?: string }) {
  return (
    <ol data-slot="timeline" className={cn("flex flex-col", className)}>
      {events.map((e, i) => (
        <li
          key={i}
          aria-current={e.state === "current" ? "step" : undefined}
          className="relative flex gap-3.5 pb-5 last:pb-0"
        >
          {i < events.length - 1 ? (
            <span
              aria-hidden
              className={cn(
                "absolute top-7 start-[11px] h-[calc(100%-32px)] w-0.5 rounded-full bg-[#dde4ee] dark:bg-pressed",
                e.state === "done" && "bg-teal dark:bg-teal",
              )}
            />
          ) : null}
          <span
            aria-hidden
            className={cn(
              "grid size-6 flex-none place-items-center rounded-full",
              e.state === "done" && "bg-teal text-white",
              e.state === "current" && "bg-surface shadow-[inset_0_0_0_7px_var(--accent-solid)]",
              e.state === "todo" &&
                "bg-surface shadow-[inset_0_0_0_2px_#c3cbd6] dark:shadow-[inset_0_0_0_2px_var(--border-control)]",
            )}
          >
            {e.state === "done" ? <CheckIcon className="size-3.5 stroke-3" /> : null}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span
              className={cn(
                "text-[15px] leading-6 font-semibold",
                e.state === "todo" ? "text-fg-muted" : "text-fg-strong",
              )}
            >
              {e.title}
            </span>
            {e.time ? <span className="text-[13px] text-fg-muted">{e.time}</span> : null}
            {e.description ? (
              <span className="text-[14px] leading-[1.6] text-fg-body">{e.description}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

export { StepIndicator, Stepper, Timeline };
