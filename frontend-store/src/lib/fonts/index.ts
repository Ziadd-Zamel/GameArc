import { Changa, Geist } from "next/font/google";

/* Body: Geist (shadcn/ui's default), exposed as --font-sans. It has Latin letters only; Arabic falls back to the system font. */
export const sansFont = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

/* Headings: Changa (free, SIL Open Font License), with Arabic and Latin letters, exposed as --font-display. */
export const displayFont = Changa({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
