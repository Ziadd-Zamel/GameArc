import { Earth, Globe } from "lucide-react";
import type { ReactNode } from "react";
import { EgyptFlag } from "@/components/ds/phone";

/**
 * The mark shown beside a region in the region selector: the country's flag, the EU flag for Europe, a globe for
 * Global, an earth for other multi-country areas (MENA, LATAM…). Region codes are the catalogue's own
 * (`Region.code`: ISO 3166-1 alpha-2, or an area code). Flags are drawn in a 4:3 box, like the kit's Egypt flag,
 * and are never mirrored in RTL. Decorative: the region's name is always written beside it.
 *
 * Only the flags the store currently sells in are drawn. An unknown country code falls back to the earth mark,
 * never to a made-up flag.
 */

const STAR = "M0,-1 0.588,0.809 -0.951,-0.309 0.951,-0.309 -0.588,0.809Z";

function Frame({ children, title }: { children: ReactNode; title: string }) {
  return (
    <svg viewBox="0 0 24 18" className="cm-flag" aria-hidden="true" data-flag={title}>
      <clipPath id={`cm-flag-${title}`}>
        <rect width="24" height="18" rx="2.5" />
      </clipPath>
      <g clipPath={`url(#cm-flag-${title})`}>{children}</g>
      <rect x="0.25" y="0.25" width="23.5" height="17.5" rx="2.3" fill="none" stroke="rgb(11 31 61 / 0.16)" strokeWidth="0.5" />
    </svg>
  );
}

const FLAGS: Record<string, () => ReactNode> = {
  US: () => (
    <Frame title="US">
      <rect width="24" height="18" fill="#b22234" />
      {[1, 3, 5, 7, 9, 11].map((i) => (
        <rect key={i} y={(i * 18) / 13} width="24" height={18 / 13} fill="#fff" />
      ))}
      <rect width="10" height={(18 / 13) * 7} fill="#3c3b6e" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => <path key={`${r}${c}`} d={STAR} fill="#fff" transform={`translate(${1.6 + c * 2.25 + (r % 2) * 1.1} ${1.5 + r * 2.1}) scale(0.62)`} />),
      )}
    </Frame>
  ),
  SA: () => (
    <Frame title="SA">
      <rect width="24" height="18" fill="#006c35" />
      <text x="12" y="8.6" fill="#fff" fontSize="4.1" fontWeight="700" textAnchor="middle" direction="rtl" fontFamily="var(--font-cairo), sans-serif">
        لا إله إلا الله محمد رسول الله
      </text>
      <path d="M6.2 12.2h11.2l0.9-0.55-0.9-0.5H6.2z M16.4 12.2v0.9" fill="#fff" stroke="#fff" strokeWidth="0.35" />
    </Frame>
  ),
  AE: () => (
    <Frame title="AE">
      <rect width="24" height="18" fill="#fff" />
      <rect width="24" height="6" fill="#00732f" />
      <rect y="12" width="24" height="6" fill="#000" />
      <rect width="6.4" height="18" fill="#ff0000" />
    </Frame>
  ),
  TR: () => (
    <Frame title="TR">
      <rect width="24" height="18" fill="#e30a17" />
      <circle cx="9.2" cy="9" r="4.5" fill="#fff" />
      <circle cx="10.35" cy="9" r="3.6" fill="#e30a17" />
      <path d={STAR} fill="#fff" transform="translate(14.2 9) rotate(-18) scale(1.5)" />
    </Frame>
  ),
  EU: () => (
    <Frame title="EU">
      <rect width="24" height="18" fill="#003399" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <path key={i} d={STAR} fill="#ffcc00" transform={`translate(${(12 + 5.4 * Math.sin(a)).toFixed(2)} ${(9 - 5.4 * Math.cos(a)).toFixed(2)}) scale(0.8)`} />;
      })}
    </Frame>
  ),
  GB: () => (
    <Frame title="GB">
      <rect width="24" height="18" fill="#012169" />
      <path d="M0 0l24 18M24 0L0 18" stroke="#fff" strokeWidth="3.6" />
      <path d="M0 0l24 18M24 0L0 18" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0v18M0 9h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v18M0 9h24" stroke="#c8102e" strokeWidth="3" />
    </Frame>
  ),
  EG: () => <EgyptFlag className="cm-flag" />,
};

/** Area codes that mean "everywhere". */
const GLOBAL = new Set(["GLB", "GLOBAL", "WW"]);

export function RegionMark({ code }: { code: string }) {
  const c = code.toUpperCase();
  if (GLOBAL.has(c)) return <Globe className="cm-region-mark" aria-hidden="true" />;
  const flag = FLAGS[c];
  if (flag) return <>{flag()}</>;
  return <Earth className="cm-region-mark" aria-hidden="true" />;
}
