import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

/** Picks the visitor's language and keeps it in the address (/ar, /en) */
export default createIntlMiddleware(routing);

export const config = {
  // Skip Next internals, API routes and files with an extension (images, favicon)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
