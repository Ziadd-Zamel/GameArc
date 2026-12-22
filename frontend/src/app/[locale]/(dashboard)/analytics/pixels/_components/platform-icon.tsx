import type { IconType } from "react-icons";
import {
  SiGoogleads,
  SiGoogleanalytics,
  SiGoogletagmanager,
  SiMeta,
  SiSnapchat,
  SiTiktok,
} from "react-icons/si";
import { cn } from "@/lib/utils/cn";

const PLATFORM: Record<PixelPlatform, { icon: IconType; className: string }> = {
  GTM: { icon: SiGoogletagmanager, className: "bg-[#246fdb]/10 text-[#246fdb]" },
  GA4: { icon: SiGoogleanalytics, className: "bg-[#e37400]/10 text-[#e37400]" },
  META: { icon: SiMeta, className: "bg-[#0866ff]/10 text-[#0866ff]" },
  TIKTOK: { icon: SiTiktok, className: "bg-surface-neutral text-strong" },
  GOOGLE_ADS: { icon: SiGoogleads, className: "bg-[#fbbc04]/15 text-[#c48a00]" },
  SNAP: { icon: SiSnapchat, className: "bg-[#fffc00]/30 text-strong" },
};

/** The platform's logo in a tinted square */
export function PlatformIcon({ platform, className }: { platform: PixelPlatform; className?: string }) {
  const { icon: Icon, className: tone } = PLATFORM[platform];
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone, className)}>
      <Icon className="size-5" />
    </span>
  );
}
