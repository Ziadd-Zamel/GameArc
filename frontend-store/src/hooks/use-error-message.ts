"use client";

import { useLocale } from "next-intl";
import { errorMessage, fieldError, retryMessage } from "@/lib/errors";
import { isServiceError } from "@/lib/errors/service-error";

/**
 * Everything a form or a page needs to show a failure, in the page's language:
 *
 *   const { message, field, retry } = useErrorMessage(login.error);
 *   message          → "Check the details you entered and try again." (null when there is no error)
 *   field("email")   → the API's message for that field, if any
 *   retry            → "Try again in 42 seconds." for a rate limit
 */
export function useErrorMessage(error: unknown) {
  const locale = useLocale() as Locale;
  const service = isServiceError(error) ? error : null;
  return {
    message: error ? errorMessage(error, locale) : null,
    field: (name: string) => fieldError(service, name),
    retry: error ? retryMessage(error, locale) : null,
    kind: service?.kind ?? null,
    code: service?.code ?? null,
  };
}
