"use client";

import * as React from "react";
import { EarthIcon, Globe2Icon, MonitorIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";

import type { Region } from "@/components/features/types";
import { Badge } from "@/components/ui/badge";

/*
 * Where a product works, and what it is (from the old commerce kit).
 *  - RegionMark: the mark beside a region's name: the country's flag, the EU flag for Europe, a globe for Global, an
 *    earth for other areas (MENA, LATAM…). Flags are drawn in a 4:3 box and never mirrored. Only the flags the store
 *    sells in are drawn; an unknown country falls back to the earth, never to a made-up flag. Decorative: the name
 *    is always written beside it.
 *  - RegionTag: a small pill with the region's code (areas get a globe) and, at md, its name.
 *  - RegionList: "tags" (up to `max` tags, then "+n"; the full list is in the accessible text) or "summary" (one
 *    line: a flag or globe with "Global", the one region's name, or "3 regions").
 *  - KindTag: direct top-up or digital card (the kit's TypeBadge preset). PlatformTag: a quiet pill (PC, PS5…).
 */
const STAR = "M0,-1 0.588,0.809 -0.951,-0.309 0.951,-0.309 -0.588,0.809Z";

function Frame({
  children,
  code,
  className,
}: {
  children: React.ReactNode;
  code: string;
  className?: string;
}) {
  const id = React.useId();
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden
      data-flag={code}
      className={cn("block h-[18px] w-6 flex-none", className)}
    >
      <clipPath id={id}>
        <rect width="24" height="18" rx="2.5" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect
        x="0.25"
        y="0.25"
        width="23.5"
        height="17.5"
        rx="2.3"
        fill="none"
        stroke="rgb(11 31 61 / 0.16)"
        strokeWidth="0.5"
      />
    </svg>
  );
}

const FLAGS: Record<string, (c?: string) => React.ReactNode> = {
  EG: (c) => (
    <Frame code="EG" className={c}>
      <rect width="24" height="6" fill="#ce1126" />
      <rect y="6" width="24" height="6" fill="#fff" />
      <rect y="12" width="24" height="6" fill="#000" />
      <circle cx="12" cy="9" r="1.6" fill="#c09300" />
    </Frame>
  ),
  US: (c) => (
    <Frame code="US" className={c}>
      <rect width="24" height="18" fill="#b22234" />
      {[1, 3, 5, 7, 9, 11].map((i) => (
        <rect key={i} y={(i * 18) / 13} width="24" height={18 / 13} fill="#fff" />
      ))}
      <rect width="10" height={(18 / 13) * 7} fill="#3c3b6e" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((col) => (
          <path
            key={`${r}${col}`}
            d={STAR}
            fill="#fff"
            transform={`translate(${1.6 + col * 2.25 + (r % 2) * 1.1} ${1.5 + r * 2.1}) scale(0.62)`}
          />
        )),
      )}
    </Frame>
  ),
  SA: (c) => (
    <Frame code="SA" className={c}>
      <rect width="24" height="18" fill="#006c35" />
      <text
        x="12"
        y="8.4"
        fill="#fff"
        fontSize="2.6"
        fontWeight="700"
        textLength="14"
        lengthAdjust="spacingAndGlyphs"
        textAnchor="middle"
        direction="rtl"
        fontFamily="var(--font-body), sans-serif"
      >
        لا إله إلا الله محمد رسول الله
      </text>
      <path
        d="M6.2 12.2h11.2l0.9-0.55-0.9-0.5H6.2z M16.4 12.2v0.9"
        fill="#fff"
        stroke="#fff"
        strokeWidth="0.35"
      />
    </Frame>
  ),
  AE: (c) => (
    <Frame code="AE" className={c}>
      <rect width="24" height="18" fill="#fff" />
      <rect width="24" height="6" fill="#00732f" />
      <rect y="12" width="24" height="6" fill="#000" />
      <rect width="6.4" height="18" fill="#ff0000" />
    </Frame>
  ),
  TR: (c) => (
    <Frame code="TR" className={c}>
      <rect width="24" height="18" fill="#e30a17" />
      <circle cx="9.2" cy="9" r="4.5" fill="#fff" />
      <circle cx="10.35" cy="9" r="3.6" fill="#e30a17" />
      <path d={STAR} fill="#fff" transform="translate(14.2 9) rotate(-18) scale(1.5)" />
    </Frame>
  ),
  CIS: (c) => (
    <Frame code="CIS" className={c}>
      <rect width="24" height="18" fill="#1b4fa8" />
      <circle cx="12" cy="8.2" r="4" fill="none" stroke="#f5c518" strokeWidth="1.3" />
      <path d="M8.5 13.6h7" stroke="#f5c518" strokeWidth="1.3" strokeLinecap="round" />
    </Frame>
  ),
  GLB: (c) => (
    <Frame code="GLB" className={c}>
      <rect width="24" height="18" fill="#2f6fe4" />
      <rect width="24" height="18" fill="#0b1f3d" opacity="0.45" />
      <g fill="none" stroke="#fff" strokeWidth="0.9">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2M7.3 6h9.4M7.3 12h9.4" />
      </g>
    </Frame>
  ),
  MENA: (c) => (
    <Frame code="MENA" className={c}>
      <rect width="24" height="18" fill="#0f9d58" />
      <path d="M0 18 24 0v18Z" fill="#0a6b3c" />
      <g fill="none" stroke="#ffd54a" strokeWidth="1">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2" />
      </g>
    </Frame>
  ),
  LATAM: (c) => (
    <Frame code="LATAM" className={c}>
      <rect width="24" height="18" fill="#f2801f" />
      <path d="M0 18 24 0v18Z" fill="#c4500a" />
      <g fill="none" stroke="#ffe08a" strokeWidth="1">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2" />
      </g>
    </Frame>
  ),
  NA: (c) => (
    <Frame code="NA" className={c}>
      <rect width="24" height="18" fill="#d62f45" />
      <path d="M0 18 24 0v18Z" fill="#8f1d2d" />
      <g fill="none" stroke="#ffffff" strokeWidth="1">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2" />
      </g>
    </Frame>
  ),
  ASIA: (c) => (
    <Frame code="ASIA" className={c}>
      <rect width="24" height="18" fill="#e23a2f" />
      <path d="M0 18 24 0v18Z" fill="#a61d16" />
      <g fill="none" stroke="#ffd54a" strokeWidth="1">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2" />
      </g>
    </Frame>
  ),
  SEA: (c) => (
    <Frame code="SEA" className={c}>
      <rect width="24" height="18" fill="#14a3b8" />
      <path d="M0 18 24 0v18Z" fill="#0b6f80" />
      <g fill="none" stroke="#ffffff" strokeWidth="1">
        <circle cx="12" cy="9" r="5.6" />
        <ellipse cx="12" cy="9" rx="2.4" ry="5.6" />
        <path d="M6.4 9h11.2" />
      </g>
    </Frame>
  ),
  EU: (c) => (
    <Frame code="EU" className={c}>
      <rect width="24" height="18" fill="#003399" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <path
            key={i}
            d={STAR}
            fill="#ffcc00"
            transform={`translate(${(12 + 5.4 * Math.sin(a)).toFixed(2)} ${(9 - 5.4 * Math.cos(a)).toFixed(2)}) scale(0.8)`}
          />
        );
      })}
    </Frame>
  ),
  KW: (c) => (
    <Frame code="KW" className={c}>
      <rect width="24" height="6" fill="#007a3d" />
      <rect y="6" width="24" height="6" fill="#fff" />
      <rect y="12" width="24" height="6" fill="#ce1126" />
      <path d="M0 0l6 6v6l-6 6z" fill="#000" />
    </Frame>
  ),
  QA: (c) => (
    <Frame code="QA" className={c}>
      <rect width="24" height="18" fill="#8a1538" />
      <path
        d="M0 0h7l2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1 2.4 1-2.4 1H0z"
        fill="#fff"
      />
    </Frame>
  ),
  BH: (c) => (
    <Frame code="BH" className={c}>
      <rect width="24" height="18" fill="#ce1126" />
      <path d="M0 0h6l3 1.8-3 1.8 3 1.8-3 1.8 3 1.8-3 1.8 3 1.8-3 1.8 3 1.8-3 1.8H0z" fill="#fff" />
    </Frame>
  ),
  OM: (c) => (
    <Frame code="OM" className={c}>
      <rect width="24" height="18" fill="#fff" />
      <rect y="12" width="24" height="6" fill="#008000" />
      <rect y="6" width="24" height="6" fill="#db161b" />
      <rect width="7" height="18" fill="#db161b" />
    </Frame>
  ),
  LB: (c) => (
    <Frame code="LB" className={c}>
      <rect width="24" height="18" fill="#ee161f" />
      <rect y="4.5" width="24" height="9" fill="#fff" />
      <path d="M12 5.6l3 5.4h-2.2v1.5h-1.6V11H9z" fill="#00a651" />
    </Frame>
  ),
  IN: (c) => (
    <Frame code="IN" className={c}>
      <rect width="24" height="6" fill="#ff9933" />
      <rect y="6" width="24" height="6" fill="#fff" />
      <rect y="12" width="24" height="6" fill="#138808" />
      <circle cx="12" cy="9" r="2.2" fill="none" stroke="#000080" strokeWidth="0.6" />
    </Frame>
  ),
  BR: (c) => (
    <Frame code="BR" className={c}>
      <rect width="24" height="18" fill="#009c3b" />
      <path d="M12 2l9.5 7L12 16 2.5 9z" fill="#ffdf00" />
      <circle cx="12" cy="9" r="3.8" fill="#002776" />
    </Frame>
  ),
  ZA: (c) => (
    <Frame code="ZA" className={c}>
      <rect width="24" height="9" fill="#e03c31" />
      <rect y="9" width="24" height="9" fill="#001489" />
      <path d="M0 0l11 9-11 9z" fill="#fff" />
      <path d="M0 1.5l9.2 7.5L0 16.5z" fill="#ffb81c" />
      <path d="M0 3l7.4 6L0 15z" fill="#000" />
      <path d="M0 0l11 9-11 9" fill="none" stroke="#fff" strokeWidth="2.2" />
      <path d="M11 9h13M0 0l11 9-11 9" fill="none" stroke="#007749" strokeWidth="1.4" />
    </Frame>
  ),
  HK: (c) => (
    <Frame code="HK" className={c}>
      <rect width="24" height="18" fill="#de2910" />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx="12"
          cy="6.6"
          rx="1.1"
          ry="2.4"
          fill="#fff"
          transform={`rotate(${i * 72} 12 9)`}
        />
      ))}
    </Frame>
  ),
  CN: (c) => (
    <Frame code="CN" className={c}>
      <rect width="24" height="18" fill="#de2910" />
      <path d={STAR} fill="#ffde00" transform="translate(5 4.5) scale(2.2)" />
      {[
        [9.5, 2],
        [11, 3.6],
        [11, 6],
        [9.5, 7.6],
      ].map(([x, y], i) => (
        <path key={i} d={STAR} fill="#ffde00" transform={`translate(${x} ${y}) scale(0.75)`} />
      ))}
    </Frame>
  ),
  JP: (c) => (
    <Frame code="JP" className={c}>
      <rect width="24" height="18" fill="#fff" />
      <circle cx="12" cy="9" r="4.8" fill="#bc002d" />
    </Frame>
  ),
  DE: (c) => (
    <Frame code="DE" className={c}>
      <rect width="24" height="6" fill="#000" />
      <rect y="6" width="24" height="6" fill="#dd0000" />
      <rect y="12" width="24" height="6" fill="#ffce00" />
    </Frame>
  ),
  FR: (c) => (
    <Frame code="FR" className={c}>
      <rect width="8" height="18" fill="#002395" />
      <rect x="8" width="8" height="18" fill="#fff" />
      <rect x="16" width="8" height="18" fill="#ed2939" />
    </Frame>
  ),
  ID: (c) => (
    <Frame code="ID" className={c}>
      <rect width="24" height="9" fill="#ce1126" />
      <rect y="9" width="24" height="9" fill="#fff" />
    </Frame>
  ),
  PH: (c) => (
    <Frame code="PH" className={c}>
      <rect width="24" height="9" fill="#0038a8" />
      <rect y="9" width="24" height="9" fill="#ce1126" />
      <path d="M0 0l13 9-13 9z" fill="#fff" />
      <circle cx="4.4" cy="9" r="1.8" fill="#fcd116" />
    </Frame>
  ),
  VN: (c) => (
    <Frame code="VN" className={c}>
      <rect width="24" height="18" fill="#da251d" />
      <path d={STAR} fill="#ffff00" transform="translate(12 9) scale(3)" />
    </Frame>
  ),
  UA: (c) => (
    <Frame code="UA" className={c}>
      <rect width="24" height="9" fill="#0057b7" />
      <rect y="9" width="24" height="9" fill="#ffd700" />
    </Frame>
  ),
  AR: (c) => (
    <Frame code="AR" className={c}>
      <rect width="24" height="18" fill="#74acdf" />
      <rect y="6" width="24" height="6" fill="#fff" />
      <circle cx="12" cy="9" r="1.7" fill="#f6b40e" />
    </Frame>
  ),
  MX: (c) => (
    <Frame code="MX" className={c}>
      <rect width="8" height="18" fill="#006847" />
      <rect x="8" width="8" height="18" fill="#fff" />
      <rect x="16" width="8" height="18" fill="#ce1126" />
      <circle cx="12" cy="9" r="1.9" fill="#8c5a2b" />
    </Frame>
  ),
  GB: (c) => (
    <Frame code="GB" className={c}>
      <rect width="24" height="18" fill="#012169" />
      <path d="M0 0l24 18M24 0L0 18" stroke="#fff" strokeWidth="3.6" />
      <path d="M0 0l24 18M24 0L0 18" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0v18M0 9h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v18M0 9h24" stroke="#c8102e" strokeWidth="3" />
    </Frame>
  ),
};

/** Area codes that mean "everywhere". */
const GLOBAL = /^(GLB|GLOBAL|WW)$/;
/** Areas rather than countries: a globe instead of a code. */
const AREAS = new Set(["GLB", "GLOBAL", "WW", "MENA", "EU", "LATAM", "NA", "ASIA", "SEA", "CIS", "GCC"]);

/** `className` sizes the mark (default: flags 24×18, globes 20px). */
function RegionMark({ code, className }: { code: string; className?: string }) {
  const c = GLOBAL.test(code.toUpperCase()) ? "GLB" : code.toUpperCase();
  const flag = FLAGS[c];
  if (flag) return <>{flag(className)}</>;
  return (
    <EarthIcon aria-hidden className={cn("size-5 flex-none stroke-[1.9] text-accent-text", className)} />
  );
}

const pill =
  "inline-flex items-center gap-[5px] rounded-full bg-hover font-semibold whitespace-nowrap text-fg-body";

function RegionTag({
  region,
  size = "sm",
  codeOnly,
}: {
  region: Region;
  size?: "sm" | "md";
  codeOnly?: boolean;
}) {
  const area = AREAS.has(region.code.toUpperCase());
  const code = (
    <span className="font-bold tracking-[0.03em] [direction:ltr] [unicode-bidi:isolate]">{region.code}</span>
  );
  return (
    <span
      title={codeOnly ? region.name : undefined}
      className={cn(pill, size === "md" ? "h-7 px-2.5 text-[13px]" : "h-[22px] px-[7px] text-[12px]")}
    >
      {area ? (
        <Globe2Icon aria-hidden className="size-3 text-accent-text" />
      ) : codeOnly ? (
        <span aria-hidden>{code}</span>
      ) : null}
      {codeOnly ? (
        <>
          {area ? <span aria-hidden>{code}</span> : null}
          <span className="sr-only">{region.name}</span>
        </>
      ) : (
        <>
          {!area ? (
            <span
              aria-hidden
              className={cn(size === "md" && "border-e border-[#cfd6df] pe-[5px] dark:border-line-subtle")}
            >
              {code}
            </span>
          ) : null}
          <span>{region.name}</span>
        </>
      )}
    </span>
  );
}

/** Up to three countries' flags side by side: says "several countries" better than a generic globe. */
function FlagStack({ regions }: { regions: Region[] }) {
  const flags = regions
    .filter((r) => FLAGS[r.code.toUpperCase()] && !GLOBAL.test(r.code.toUpperCase()))
    .slice(0, 3);
  if (!flags.length) return <Globe2Icon aria-hidden className="h-3.5 w-4 flex-none" />;
  return (
    <span aria-hidden className="inline-flex flex-none items-center gap-[3px]">
      {flags.map((r) => (
        <span
          key={r.code}
          className="block h-3 w-4 flex-none overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.18)]"
        >
          <RegionMark code={r.code} className="block h-3! w-4! max-w-none rounded-none" />
        </span>
      ))}
    </span>
  );
}

function RegionList({
  regions,
  max = 2,
  size = "sm",
  codeOnly = true,
  variant = "tags",
  className,
}: {
  regions: Region[];
  max?: number;
  size?: "sm" | "md";
  codeOnly?: boolean;
  variant?: "tags" | "summary";
  className?: string;
}) {
  const t = useTranslations("Store");
  if (!regions.length) return null;
  if (variant === "summary") {
    const one = regions.length === 1 ? regions[0] : null;
    return (
      <span className={cn("inline-flex min-w-0 items-center gap-[5px]", className)}>
        {one ? <RegionMark code={one.code} className="h-3 w-4" /> : <FlagStack regions={regions} />}
        <span>
          {one
            ? GLOBAL.test(one.code.toUpperCase())
              ? t("global")
              : one.name
            : t("regions", { n: regions.length })}
        </span>
      </span>
    );
  }
  const shown = regions.slice(0, max);
  const rest = regions.length - shown.length;
  return (
    <span className={cn("inline-flex min-w-0 flex-wrap gap-1", className)}>
      {shown.map((r) => (
        <RegionTag key={r.code} region={r} size={size} codeOnly={codeOnly} />
      ))}
      {rest > 0 ? (
        <span
          className={cn(
            pill,
            "bg-transparent shadow-[inset_0_0_0_1px_var(--border-subtle)]",
            size === "md" ? "h-7 px-2.5 text-[13px]" : "h-[22px] px-[7px] text-[12px]",
          )}
        >
          <bdi dir="ltr" aria-hidden>
            +{rest}
          </bdi>
          <span className="sr-only">
            {t("regionsList", {
              count: t("regions", { n: regions.length }),
              names: regions.map((r) => r.name).join("، "),
            })}
          </span>
        </span>
      ) : null}
    </span>
  );
}

function KindTag({ kind, size = "sm" }: { kind: ProductKind; size?: "sm" | "md" }) {
  const t = useTranslations("Store");
  return (
    <Badge type={kind === "TOPUP" ? "topup" : "giftcard"} size={size === "sm" ? "sm" : "md"}>
      {kind === "TOPUP" ? t("topup") : kind === "STEAM_GAME" ? t("steamGift") : t("giftKind")}
    </Badge>
  );
}

function PlatformTag({ children }: { children: React.ReactNode }) {
  return (
    <span className={cn(pill, "h-[26px] px-2.5 text-[13px] [&>svg]:size-[13px]")}>
      <MonitorIcon aria-hidden />
      <bdi>{children}</bdi>
    </span>
  );
}

/** Region codes that are an area, not a country (tested in any case) */
const AREA = /^(GLB|GLOBAL|WW|ME|MENA|EU|LATAM|ASIA|SEA|CIS)$/i;

export { AREA, FlagStack, KindTag, PlatformTag, RegionList, RegionMark, RegionTag };
