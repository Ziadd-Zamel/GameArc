"use client";

import { useLocale } from "next-intl";
import { errorMessage, fieldError, retryMessage } from "@/lib/errors";
import { isServiceError } from "@/lib/errors/service-error";

/**
 * Everything a form or a page needs to show a failure, in the page's language:
 *
 *   const { message, field, retry } = useErrorMessage(login.error);
 *   message          → "Check the details you entered and try again." (null when there is no error)
 *   field("email")   → "Check this field" when the API refused that field (its own English words are never shown)
 *   retry            → "Try again in 42 seconds." for a rate limit
 */
const CHECK_FIELD: Record<Locale, string> = { ar: "راجع هذه الخانة", en: "Check this field" };

export function useErrorMessage(error: unknown) {
  const locale = useLocale() as Locale;
  const service = isServiceError(error) ? error : null;
  return {
    message: error ? errorMessage(error, locale) : null,
    field: (name: string) => (fieldError(service, name) ? CHECK_FIELD[locale] : undefined),
    retry: error ? retryMessage(error, locale) : null,
    kind: service?.kind ?? null,
    code: service?.code ?? null,
  };
}
