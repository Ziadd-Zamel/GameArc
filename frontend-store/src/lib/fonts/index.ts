import { Changa, Noto_Kufi_Arabic } from "next/font/google";

/*
 * One family per role, each drawing Arabic and English together, so both scripts share the same
 * baseline and sit centred in buttons, fields and chips without per-language adjustments.
 */

/* Body: Noto Kufi Arabic (Arabic + Latin). Exposed as --font-body. */
const body = Noto_Kufi_Arabic({ subsets: ["arabic", "latin"], variable: "--font-body", display: "swap" });

/* Headings: Changa (Arabic + Latin), a squared sporty Kufi. Exposed as --font-display. */
const display = Changa({ subsets: ["arabic", "latin"], variable: "--font-display", display: "swap" });

export const fontVariables = `${body.variable} ${display.variable}`;
