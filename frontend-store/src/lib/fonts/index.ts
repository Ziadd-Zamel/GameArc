import { Changa } from "next/font/google";
import localFont from "next/font/local";

/*
 * One family per role, each drawing Arabic and English together, so both scripts share the same
 * baseline and sit centred in buttons, fields and chips without per-language adjustments.
 */

/*
 * Body: Noto Kufi Arabic (Arabic + Latin), Google's own files (SIL Open Font License). Its Arabic file is 124 KB, mostly
 * letters of other languages, so what Arabic text needs is its own 28 KB file: the same outlines, weights and joining
 * rules, made with HarfBuzz's subsetter. The full file and the rare characters are in styles/globals.css, which also
 * joins them all as --font-body; the browser fetches those only when a page has such a character.
 */
const bodyLatin = localFont({
  src: "./files/noto-kufi-latin.woff2",
  weight: "100 900",
  variable: "--font-body-latin",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+304, U+308, U+329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
const bodyArabic = localFont({
  src: "./files/noto-kufi-arabic-core.woff2",
  weight: "100 900",
  variable: "--font-body-arabic",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+60C, U+61B-61C, U+61F, U+621-655, U+660-66D, U+670-671, U+67E, U+686, U+698, U+6A4, U+6A9, U+6AF, U+6CC, U+6F0-6F9, U+200C-200E, U+2010-2011",
    },
  ],
});

/* Headings: Changa (Arabic + Latin), a squared sporty Kufi. Exposed as --font-display. */
const display = Changa({ subsets: ["arabic", "latin"], variable: "--font-display", display: "swap" });

export const fontVariables = `${bodyLatin.variable} ${bodyArabic.variable} ${display.variable}`;
