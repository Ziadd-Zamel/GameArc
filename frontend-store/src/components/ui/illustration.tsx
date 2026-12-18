import type { ReactNode } from "react";
import { cn } from "cn";

/*
 * GameArc spot illustrations (from the old kit). One drawing language for every scene:
 *  - a soft royal-tint disc behind the subject and a faint ground shadow;
 *  - objects in white with a 3px navy outline and rounded joins;
 *  - exactly one lime accent per scene (the thing that matters);
 *  - two or three small sparkles, never more.
 * Problem states (connection, error, maintenance, restricted) swap the lime accent for a soft error or
 * warning tint via `tone`, so the family stays recognisable while the meaning changes.
 * Decorative by default (aria-hidden); give `label` only when the picture carries meaning on its own.
 */

/* Scene parts are coloured by class (i-o outline, i-a accent, i-l line…) from this one style string. */
const art =
  "block h-[120px] w-auto overflow-visible [--ill-accent:var(--color-lime)] [--ill-bg:var(--accent-subtle)] [--ill-line:var(--color-navy)] [--ill-soft:#dce8fc] [--ill-soft-line:#b5c9ec] data-[tone=error]:[--ill-accent:#f6b9bd] data-[tone=error]:[--ill-bg:#fdf0f0] data-[tone=error]:[--ill-soft:#f9dcde] data-[tone=error]:[--ill-soft-line:#e9b4b8] data-[tone=warning]:[--ill-accent:#fbd38d] data-[tone=warning]:[--ill-bg:#fdf4e4] data-[tone=warning]:[--ill-soft:#fbe6c2] data-[tone=warning]:[--ill-soft-line:#e8c58c] data-[tone=neutral]:[--ill-accent:#cfd8e5] data-[tone=neutral]:[--ill-bg:#eef2f7] data-[tone=neutral]:[--ill-soft:#e2e8f0] data-[tone=neutral]:[--ill-soft-line:#c3cddb] dark:[--ill-soft-line:#5f7aa6] dark:data-[tone=error]:[--ill-bg:var(--danger-subtle)] dark:data-[tone=warning]:[--ill-bg:var(--warning-subtle)] dark:data-[tone=neutral]:[--ill-bg:var(--bg-hover)] [&_.i-bg]:fill-(--ill-bg) [&_.i-shadow]:fill-[rgb(11_31_61/0.08)] dark:[&_.i-shadow]:fill-[rgb(0_0_0/0.3)] [&_*]:[stroke-linecap:round] [&_*]:[stroke-linejoin:round] [&_.i-o]:fill-white [&_.i-o]:stroke-(--ill-line) [&_.i-o]:stroke-3 [&_.i-fill]:fill-white [&_.i-a]:fill-(--ill-accent) [&_.i-a]:stroke-(--ill-line) [&_.i-a]:stroke-3 [&_.i-a-flat]:fill-(--ill-accent) [&_.i-s]:fill-(--ill-soft) [&_.i-s]:stroke-(--ill-line) [&_.i-s]:stroke-3 [&_.i-soft]:fill-(--ill-soft) [&_.i-l]:fill-none [&_.i-l]:stroke-(--ill-line) [&_.i-l]:stroke-3 [&_.i-ls]:fill-none [&_.i-ls]:stroke-(--ill-soft-line) [&_.i-ls]:stroke-[3.5] [&_.i-dash]:fill-none [&_.i-dash]:stroke-(--ill-soft-line) [&_.i-dash]:stroke-[3.5] [&_.i-dash]:[stroke-dasharray:0.5_8] [&_.i-dot]:fill-(--ill-line) [&_.i-dot-soft]:fill-(--ill-soft-line) [&_.i-hi]:fill-none [&_.i-hi]:stroke-white [&_.i-hi]:stroke-4 [&_.i-hi-soft]:fill-none [&_.i-hi-soft]:stroke-(--ill-soft-line) [&_.i-hi-soft]:stroke-[3.5] [&_.i-handle]:fill-none [&_.i-handle]:stroke-(--ill-line) [&_.i-handle]:stroke-14 [&_.i-a-line]:fill-none [&_.i-a-line]:stroke-(--ill-accent) [&_.i-a-line]:stroke-7 [&_.i-wifi]:fill-none [&_.i-wifi]:stroke-(--ill-line) [&_.i-wifi]:stroke-6 [&_.i-wifi--lost]:stroke-(--ill-soft-line) [&_.i-zz]:fill-none [&_.i-zz]:stroke-royal [&_.i-zz]:stroke-[2.5] [&_.i-shackle]:fill-none [&_.i-shackle]:stroke-(--ill-line) [&_.i-shackle]:stroke-12 [&_.i-shackle-in]:fill-none [&_.i-shackle-in]:stroke-white [&_.i-shackle-in]:stroke-6 [&_.i-key]:stroke-5 [&_.i-cut]:fill-(--ill-bg) [&_.i-cut]:stroke-(--ill-line) [&_.i-cut]:stroke-3 [&_.i-spark]:fill-royal [&_.i-spark-a]:fill-(--ill-accent) [&_.i-spark-a]:stroke-(--ill-line) [&_.i-spark-a]:stroke-[1.2]";

type IllustrationName =
  | "cart"
  | "favorites"
  | "orders"
  | "players"
  | "search"
  | "filters"
  | "notifications"
  | "products"
  | "giftcards"
  | "list"
  | "unavailable"
  | "connection"
  | "error"
  | "maintenance"
  | "restricted"
  | "player-id";

type IllustrationTone = "brand" | "warning" | "error" | "neutral";

const spark = (x: number, y: number, s = 1, accent = false) => (
  <path
    key={`${x}-${y}`}
    className={accent ? "i-spark-a" : "i-spark"}
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z"
  />
);

/** Gear outline with eight teeth, centred at (cx, cy). */
function gearPath(cx: number, cy: number, ro: number, ri: number, teeth = 8) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const w = step * 0.22;
    const p = (r: number, ang: number) =>
      `${(cx + r * Math.cos(ang)).toFixed(1)} ${(cy + r * Math.sin(ang)).toFixed(1)}`;
    pts.push(p(ri, a - step / 2 + w), p(ro, a - w), p(ro, a + w), p(ri, a + step / 2 - w));
  }
  return `M${pts.join(" L")} Z`;
}

const SCENES: Record<IllustrationName, ReactNode> = {
  cart: (
    <>
      <rect className="i-a" x="98" y="22" width="36" height="24" rx="5" transform="rotate(-12 116 34)" />
      <path className="i-l" d="M106 31 L124 27" transform="rotate(-12 116 34)" />
      <path className="i-l" d="M44 46 H58 L72 98" />
      <path className="i-o" d="M64 56 H152 L141 96 H74 Z" />
      <path className="i-ls" d="M69 71 H147 M72 84 H144 M94 57 L96 95 M120 57 L118 95" />
      <path className="i-l" d="M74 96 L70 108 H142" />
      <circle className="i-o" cx="82" cy="118" r="7" />
      <circle className="i-o" cx="132" cy="118" r="7" />
      {spark(160, 40)}
      {spark(38, 28, 0.8, true)}
    </>
  ),
  favorites: (
    <>
      <path
        className="i-o"
        d="M100 120 C70 100 52 84 52 63 C52 49 63 39 76 39 C86 39 95 45 100 53 C105 45 114 39 124 39 C137 39 148 49 148 63 C148 84 130 100 100 120 Z"
      />
      <path className="i-ls" d="M66 62 C66 55 71 51 77 51" />
      <path
        className="i-a"
        transform="translate(146 30) scale(0.34) translate(-100 -80)"
        d="M100 120 C70 100 52 84 52 63 C52 49 63 39 76 39 C86 39 95 45 100 53 C105 45 114 39 124 39 C137 39 148 49 148 63 C148 84 130 100 100 120 Z"
      />
      {spark(44, 34)}
      {spark(160, 92, 0.75)}
    </>
  ),
  orders: (
    <>
      <path
        className="i-o"
        d="M66 26 H130 V120 L122 114 L114 120 L106 114 L98 120 L90 114 L82 120 L74 114 L66 120 Z"
      />
      <path className="i-ls" d="M78 44 H118 M78 58 H110 M78 72 H114" />
      <path className="i-l" d="M78 92 H94 M106 92 H118" />
      <circle className="i-a" cx="134" cy="40" r="15" />
      <path className="i-l" d="M134 32 V40 L140 44" />
      {spark(48, 44)}
      {spark(156, 100, 0.8)}
    </>
  ),
  players: (
    <>
      <rect className="i-o" x="46" y="36" width="104" height="70" rx="12" />
      <circle className="i-s" cx="74" cy="64" r="12" />
      <path className="i-l" d="M58 92 C60 83 66 79 74 79 C82 79 88 83 90 92" />
      <path className="i-ls" d="M100 58 H134 M100 72 H124" />
      <path className="i-l" d="M100 88 H116" />
      <g transform="translate(134 106)">
        <path
          className="i-a"
          d="M-22 -8 C-22 -14 -18 -16 -12 -16 H12 C18 -16 22 -14 22 -8 L24 6 C25 12 20 15 15 11 L10 6 H-10 L-15 11 C-20 15 -25 12 -24 6 Z"
        />
        <path className="i-l" d="M-13 -9 V-1 M-17 -5 H-9" />
        <circle className="i-dot" cx="10" cy="-8" r="2.4" />
        <circle className="i-dot" cx="15" cy="-3" r="2.4" />
      </g>
      {spark(40, 28, 0.8, true)}
      {spark(162, 40)}
    </>
  ),
  "player-id": (
    <>
      <rect className="i-o" x="62" y="20" width="76" height="116" rx="14" />
      <rect className="i-s" x="70" y="32" width="60" height="88" rx="8" />
      <circle className="i-o" cx="88" cy="52" r="9" />
      <path className="i-ls" d="M102 48 H122 M102 56 H116" />
      <rect className="i-a" x="76" y="70" width="48" height="16" rx="8" />
      <path className="i-l" d="M84 78 H116" />
      <path className="i-ls" d="M78 98 H122 M78 108 H110" />
      <circle className="i-o" cx="152" cy="74" r="12" />
      <path className="i-l" d="M146 74 L150 78 L158 70" />
      <path className="i-l i-dash" d="M126 78 C134 78 136 76 140 75" />
      {spark(46, 40)}
    </>
  ),
  search: (
    <>
      <path className="i-l i-handle" d="M116 92 L140 116" />
      <path className="i-a-line" d="M120 96 L138 114" />
      <circle className="i-o" cx="92" cy="68" r="31" />
      <circle className="i-soft" cx="92" cy="68" r="22" />
      <path className="i-hi" d="M76 58 C80 50 88 46 96 46" />
      <circle className="i-dot-soft" cx="84" cy="70" r="3" />
      <circle className="i-dot-soft" cx="94" cy="70" r="3" />
      <circle className="i-dot-soft" cx="104" cy="70" r="3" />
      {spark(146, 36)}
      {spark(48, 104, 0.8, true)}
    </>
  ),
  filters: (
    <>
      <path className="i-o" d="M52 34 H140 L106 74 V108 L86 118 V74 Z" />
      <path className="i-ls" d="M62 44 H130" />
      <rect className="i-a" x="122" y="90" width="44" height="22" rx="11" />
      <circle className="i-o" cx="154" cy="101" r="7" />
      <path className="i-l" d="M124 64 L134 74 M134 64 L124 74" />
      {spark(40, 96, 0.8)}
      {spark(158, 36)}
    </>
  ),
  notifications: (
    <>
      <circle className="i-o" cx="100" cy="27" r="4" />
      <path
        className="i-o"
        d="M100 31 C80 31 70 47 70 65 V84 L60 98 H140 L130 84 V65 C130 47 120 31 100 31 Z"
      />
      <path className="i-hi-soft" d="M82 63 C82 53 88 47 96 45" />
      <circle className="i-a" cx="100" cy="108" r="9" />
      <path className="i-zz" d="M140 34 H150 L140 44 H150 M156 20 H162 L156 26 H162" />
      {spark(46, 46)}
    </>
  ),
  products: (
    <>
      <path className="i-s" d="M58 66 L100 52 L142 66 L100 80 Z" />
      <path className="i-o" d="M58 66 L100 80 L142 66 V106 L100 120 L58 106 Z" />
      <path className="i-l" d="M100 80 V120" />
      <path className="i-o" d="M58 66 L44 48 L86 34 L100 52 Z" />
      <path className="i-a" d="M142 66 L156 48 L114 34 L100 52 Z" />
      <path className="i-ls" d="M70 92 L86 97" />
      {spark(46, 92, 0.8)}
      {spark(160, 92)}
    </>
  ),
  giftcards: (
    <>
      <rect className="i-s" x="64" y="34" width="92" height="60" rx="10" transform="rotate(8 110 64)" />
      <rect className="i-fill" x="44" y="50" width="98" height="64" rx="10" />
      <rect className="i-a-flat" x="68" y="50" width="13" height="64" />
      <path className="i-a" d="M74.5 50 C68 37 56 40 60 48 C62 52 68 52 74.5 50 Z" />
      <path className="i-a" d="M74.5 50 C81 37 93 40 89 48 C87 52 81 52 74.5 50 Z" />
      <path className="i-ls" d="M96 74 H126" />
      <path className="i-l" d="M96 94 H128" />
      <rect className="i-l" x="44" y="50" width="98" height="64" rx="10" />
      <path className="i-l" d="M68 50 V114 M81 50 V114" />
      {spark(160, 30)}
      {spark(36, 112, 0.8, true)}
    </>
  ),
  list: (
    <>
      <rect className="i-o" x="60" y="32" width="80" height="94" rx="12" />
      <rect className="i-a" x="82" y="25" width="36" height="15" rx="7" />
      <circle className="i-soft" cx="78" cy="62" r="5" />
      <circle className="i-soft" cx="78" cy="82" r="5" />
      <circle className="i-soft" cx="78" cy="102" r="5" />
      <path className="i-dash" d="M92 62 H124 M92 82 H124 M92 102 H116" />
      {spark(152, 46)}
      {spark(46, 96, 0.8)}
    </>
  ),
  unavailable: (
    <>
      <path className="i-o" d="M64 26 H116 L134 44 V122 H64 Z" />
      <path className="i-l" d="M116 26 V44 H134" />
      <path className="i-ls" d="M76 58 H118 M76 72 H112 M76 86 H104" />
      <circle className="i-a" cx="132" cy="104" r="18" />
      <circle className="i-l" cx="132" cy="104" r="8" />
      <path className="i-l" d="M126.5 98.5 L137.5 109.5" />
      {spark(46, 40)}
    </>
  ),
  connection: (
    <>
      <path
        className="i-o"
        d="M62 114 C46 114 40 99 48 89 C44 72 61 62 73 68 C79 50 107 46 117 62 C133 56 151 68 147 87 C161 91 159 114 141 114 Z"
      />
      <path className="i-wifi" d="M74 92 C90 76 110 76 126 92" />
      <path className="i-wifi i-wifi--lost" d="M64 80 C86 58 114 58 136 80" />
      <circle className="i-dot" cx="100" cy="102" r="5" />
      <circle className="i-a" cx="146" cy="44" r="14" />
      <path className="i-l" d="M141 39 L151 49 M151 39 L141 49" />
      {spark(42, 44)}
    </>
  ),
  error: (
    <>
      <rect className="i-o" x="46" y="32" width="108" height="80" rx="12" />
      <path className="i-l" d="M46 50 H154" />
      <circle className="i-dot" cx="58" cy="41" r="2.6" />
      <circle className="i-dot" cx="67" cy="41" r="2.6" />
      <circle className="i-dot" cx="76" cy="41" r="2.6" />
      <path className="i-l" d="M60 94 L78 76 L90 86 L102 68 L114 98" />
      <path className="i-a" d="M140 84 L160 118 H120 Z" />
      <path className="i-l" d="M140 96 V105" />
      <circle className="i-dot" cx="140" cy="111" r="2" />
      {spark(38, 104, 0.8)}
    </>
  ),
  maintenance: (
    <>
      <path className="i-o" d={gearPath(86, 76, 33, 25)} />
      <circle className="i-s" cx="86" cy="76" r="10" />
      <g transform="rotate(40 128 76)">
        <rect className="i-a" x="122" y="62" width="12" height="58" rx="6" />
        <circle className="i-a" cx="128" cy="52" r="15" />
        <rect className="i-cut" x="123" y="34" width="10" height="16" rx="2" />
      </g>
      {spark(152, 36)}
      {spark(44, 32, 0.8)}
    </>
  ),
  restricted: (
    <>
      <path className="i-shackle" d="M80 68 V54 C80 42 89 33 100 33 C111 33 120 42 120 54 V68" />
      <path className="i-shackle-in" d="M80 68 V54 C80 42 89 33 100 33 C111 33 120 42 120 54 V68" />
      <rect className="i-o" x="66" y="66" width="68" height="54" rx="12" />
      <circle className="i-a" cx="100" cy="89" r="12" />
      <circle className="i-dot" cx="100" cy="86" r="4" />
      <path className="i-l i-key" d="M100 89 V97" />
      {spark(150, 44)}
      {spark(48, 104, 0.8)}
    </>
  ),
};

/** A GameArc spot illustration (200×150). */
function Illustration({
  name,
  tone = "brand",
  size,
  label,
  className,
}: {
  name: IllustrationName;
  tone?: IllustrationTone;
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 150"
      data-slot="illustration"
      className={cn(art, className)}
      data-tone={tone === "brand" ? undefined : tone}
      style={size ? { height: size } : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <circle className="i-bg" cx="100" cy="74" r="62" />
      <ellipse className="i-shadow" cx="100" cy="134" rx="48" ry="5" />
      {SCENES[name]}
    </svg>
  );
}

export { Illustration };
export type { IllustrationName, IllustrationTone };
