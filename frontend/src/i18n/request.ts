import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    // Show "Namespace.key" instead of crashing when a key is missing
    getMessageFallback: ({ namespace, key }) => [namespace, key].filter(Boolean).join("."),
    onError: (error) => {
      if (error.code !== "MISSING_MESSAGE") console.error(error);
    },
  };
});
