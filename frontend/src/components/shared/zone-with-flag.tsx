import Image from "next/image";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils/cn";

/** Codes with a file in public/flags. Add the SVG and its code here when a new country launches. */
const FLAGS = new Set(["eg"]);

/** The flag's URL, or undefined when public/flags has none for this code. */
export const zoneFlag = (zone: Pick<Zone, "code">) => {
  const code = zone.code.toLowerCase();
  return FLAGS.has(code) ? `/flags/${code}.svg` : undefined;
};

export const zoneName = (
  zone: Pick<Zone, "nameAr" | "nameEn">,
  locale: string,
) => (locale === "ar" ? zone.nameAr : zone.nameEn);

/** The round flag, or the country code in a circle when there is no flag file yet. */
export function ZoneFlag({
  zone,
  className,
}: {
  zone: Pick<Zone, "code">;
  className?: string;
}) {
  const src = zoneFlag(zone);
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={20}
        height={20}
        className={cn("size-5 shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-primary-weakest text-[9px] font-bold text-brand-primary",
        className,
      )}
    >
      {zone.code}
    </span>
  );
}

type ZoneWithFlagProps = {
  zone: Zone | null;
  className?: string;
};

export function ZoneWithFlag({ zone, className }: ZoneWithFlagProps) {
  const locale = useLocale();
  if (!zone) return <span>—</span>;

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <ZoneFlag zone={zone} />
      <span>{zoneName(zone, locale)}</span>
    </div>
  );
}
