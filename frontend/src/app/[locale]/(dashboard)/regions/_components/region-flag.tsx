import { Globe } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Worldwide codes, shown with a globe */
const WORLD = new Set(["WW", "GLB", "GLOBAL", "ROW"]);

export const regionName = (
  region: Pick<Region, "nameAr" | "nameEn">,
  locale: string,
) => (locale === "ar" ? region.nameAr : region.nameEn);

/** The region's flag; a globe for worldwide; the code in a box for other areas (MENA, LATAM…). */
export default function RegionFlag({
  region,
  className,
}: {
  region: Pick<RegionWithFlag, "code" | "flag">;
  className?: string;
}) {
  if (region.flag) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- an inline SVG data URL, nothing to optimize
      <img
        src={region.flag}
        alt=""
        className={cn(
          "h-7 w-10 shrink-0 rounded-sm object-cover ring-1 ring-border-default",
          className,
        )}
      />
    );
  }
  return (
    <span
      dir="ltr"
      className={cn(
        "flex h-7 min-w-10 shrink-0 items-center justify-center rounded-sm bg-surface-neutral px-1 text-[10px] font-bold text-strong",
        className,
      )}
    >
      {WORLD.has(region.code) ? (
        <Globe className="size-4 text-weak" />
      ) : (
        region.code
      )}
    </span>
  );
}
