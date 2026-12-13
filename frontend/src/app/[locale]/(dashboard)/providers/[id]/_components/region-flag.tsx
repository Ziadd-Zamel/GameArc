import { Globe, MapPin } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Areas shown with a globe instead of a flag */
const WORLD = new Set(["WW", "GLB", "ROW"]);

/** The region's flag; a globe for worldwide regions; its code for other areas; a pin for named groups ("KH/MY/PH/SG"). */
export default function RegionFlag({
  region,
  className,
}: {
  region: Pick<CatalogRegion, "regionCode" | "flag">;
  className?: string;
}) {
  if (region.flag) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- an inline SVG data URL, nothing to optimize
      <img
        src={region.flag}
        alt=""
        className={cn("h-7 w-10 shrink-0 rounded-md object-cover ring-1 ring-border-default", className)}
      />
    );
  }
  if (region.regionCode && WORLD.has(region.regionCode)) {
    return (
      <span
        className={cn(
          "flex h-7 w-10 shrink-0 items-center justify-center rounded-md bg-surface-neutral text-weak",
          className,
        )}
      >
        <Globe className="size-4" />
      </span>
    );
  }
  if (!region.regionCode) {
    return (
      <span
        className={cn(
          "flex h-7 w-10 shrink-0 items-center justify-center rounded-md bg-surface-neutral text-weak",
          className,
        )}
      >
        <MapPin className="size-4" />
      </span>
    );
  }
  return (
    <span
      dir="ltr"
      className={cn(
        "flex h-7 min-w-10 shrink-0 items-center justify-center rounded-md bg-surface-neutral px-1 text-[10px] font-bold text-strong",
        className,
      )}
    >
      {region.regionCode}
    </span>
  );
}
