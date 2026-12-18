import Image from "next/image";
import { SITE } from "@/config/site";
import { cn } from "@/lib/utils/cn";

type Variant = "stacked" | "icon" | "wordmark";

/**
 * Where the logo sits:
 * - "theme": follows light/dark (positive logo in light mode, reversed in dark)
 * - "reversed": always the white + lime logo, for surfaces that are navy in both modes
 */
type Tone = "theme" | "reversed";

const SIZES: Record<Variant, { width: number; height: number }> = {
  stacked: { width: 496, height: 280 },
  icon: { width: 277, height: 203 },
  wordmark: { width: 496, height: 57 },
};

/** GameArc logo. Brand rule: never stretched or recoloured, and not below its minimum size (full 160px, icon 64px, wordmark 140px). */
export default function BrandLogo({
  variant = "stacked",
  tone = "theme",
  className,
  priority,
}: {
  variant?: Variant;
  tone?: Tone;
  className?: string;
  priority?: boolean;
}) {
  const { width, height } = SIZES[variant];
  const shared = { width, height, priority };
  const classes = cn("h-auto object-contain", className);

  if (tone === "reversed") {
    return <Image src={SITE.brand.reversed[variant]} alt="GameArc" {...shared} className={classes} />;
  }

  // Both are rendered and CSS shows the right one, so there is no flash or hydration mismatch
  return (
    <>
      <Image
        src={SITE.brand.positive[variant]}
        alt="GameArc"
        {...shared}
        className={cn(classes, "dark:hidden")}
      />
      <Image
        src={SITE.brand.reversed[variant]}
        alt=""
        aria-hidden
        {...shared}
        className={cn(classes, "hidden dark:block")}
      />
    </>
  );
}
