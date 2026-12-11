import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/*
 * GameArc spot illustration for empty and error states: a soft brand blob, two stacked
 * "game cards" in line art, lime sparkles, and the state's icon in the front card.
 * Drawn with theme variables, so it follows light and dark mode.
 */
export default function EmptyIllustration({
  icon,
  tone = "brand",
  className,
}: {
  icon: ReactNode;
  tone?: "brand" | "error";
  className?: string;
}) {
  const error = tone === "error";
  const blob = error
    ? "var(--bg-red-weakest)"
    : "var(--bg-brand-primary-weakest)";
  const stroke = error ? "var(--text-error)" : "var(--color-primary-300)";

  return (
    <div
      aria-hidden
      className={cn(
        "relative h-[150px] w-[204px] shrink-0 [--ill-line:var(--color-primary-100)] dark:[--ill-line:#24375a]",
        error && "[--ill-line:#f6d3d5] dark:[--ill-line:#4a2328]",
        className,
      )}
    >
      <svg
        viewBox="0 0 240 176"
        fill="none"
        className="absolute inset-0 size-full"
      >
        {/* Soft blob and ground */}
        <path
          d="M38 64C52 30 92 16 128 22c38 6 66 22 78 50 13 30 2 62-26 78-30 17-78 18-112 4C36 141 22 100 38 64Z"
          fill={blob}
        />
        <ellipse cx="120" cy="166" rx="66" ry="5" fill={blob} />

        {/* Back card, tilted */}
        <rect
          x="74"
          y="30"
          width="100"
          height="118"
          rx="14"
          transform="rotate(-9 124 89)"
          fill="var(--bg-surface-raised)"
          stroke={stroke}
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />

        {/* Front card */}
        <rect
          x="64"
          y="38"
          width="112"
          height="122"
          rx="16"
          fill="var(--bg-surface-raised)"
          stroke={stroke}
          strokeWidth="1.5"
        />
        <circle cx="120" cy="80" r="22" fill={blob} />
        <rect
          x="88"
          y="114"
          width="64"
          height="7"
          rx="3.5"
          fill="var(--ill-line)"
        />
        <rect
          x="100"
          y="128"
          width="40"
          height="7"
          rx="3.5"
          fill="var(--ill-line)"
        />

        {/* Lime sparkles and dots */}
        <path
          d="M196 30c1.2 6.4 3.6 8.8 10 10-6.4 1.2-8.8 3.6-10 10-1.2-6.4-3.6-8.8-10-10 6.4-1.2 8.8-3.6 10-10Z"
          fill="var(--color-lime)"
        />
        <path
          d="M42 88c.8 4.2 2.4 5.8 6.6 6.6-4.2.8-5.8 2.4-6.6 6.6-.8-4.2-2.4-5.8-6.6-6.6 4.2-.8 5.8-2.4 6.6-6.6Z"
          fill="var(--color-lime)"
        />
        <circle cx="206" cy="122" r="3.5" fill={stroke} fillOpacity="0.5" />
        <circle cx="52" cy="40" r="2.5" fill={stroke} fillOpacity="0.5" />
        <circle cx="34" cy="132" r="3" fill="var(--color-lime)" />
      </svg>

      {/* The state's icon sits in the front card's circle (x 120, y 80 of 240 × 176) */}
      <span
        className={cn(
          "absolute top-[45.45%] left-1/2 flex -translate-x-1/2 -translate-y-1/2 [&_svg]:size-6",
          error ? "text-error" : "text-brand-primary",
        )}
      >
        {icon}
      </span>
    </div>
  );
}
