import { Cairo, Saira } from "next/font/google";

/*
 * Stand-ins until the licensed brand fonts are added to /public/fonts:
 *   Headline: ITC Handel Gothic Arabic · Sub-headline: Mazhik · CTA: AQEEQ Sans Pro
 * Cairo covers Arabic + Latin body text; Saira is close to the brand's squared headline style.
 */
export const bodyFont = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-body",
  display: "swap",
});

export const displayFont = Saira({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
  // No Arial-based fallback: it has Arabic letters and would win over Cairo for Arabic text in headings
  adjustFontFallback: false,
});
