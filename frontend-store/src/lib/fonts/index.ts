import { Changa } from "next/font/google";

/*
 * Body: Cairo, self-hosted from ./files and declared in styles/globals.css ("GA Cairo").
 * It is declared there, not with next/font, because its vertical metrics need correcting:
 * as shipped, Cairo sits Arabic letters about 3px below the centre of every button, badge and pill.
 *
 * Headings: Changa (free, SIL Open Font License). Squared and technical like the brand's
 * headline font, with real Arabic and Latin letters. Used only for page and section titles.
 */
export const displayFont = Changa({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
