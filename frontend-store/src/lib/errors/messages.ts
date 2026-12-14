import { isServiceError } from "./service-error";

/**
 * Customer-facing words for every failure, in both languages. Specific codes first, then the kind. The API's own
 * message (English, sometimes technical) is never shown as is. Keep these plain and free of promises.
 */

type Words = Record<Locale, string>;

const BY_CODE: Record<string, Words> = {
  ACCOUNT_EXISTS: {
    ar: "يوجد حساب بهذا البريد الإلكتروني أو رقم الهاتف. سجّل الدخول للمتابعة.",
    en: "An account with this email or phone already exists. Log in to continue.",
  },
};

const BY_KIND: Record<ApiErrorKind, Words> = {
  validation: { ar: "راجع البيانات المُدخلة وحاول مرة أخرى.", en: "Check the details you entered and try again." },
  unauthorized: { ar: "انتهت جلستك. سجّل الدخول مرة أخرى.", en: "Your session has ended. Please log in again." },
  forbidden: { ar: "لا يمكنك تنفيذ هذا الإجراء.", en: "You can't do this." },
  not_found: { ar: "لم نعثر على ما تبحث عنه.", en: "We couldn't find what you're looking for." },
  conflict: { ar: "لا يمكن تنفيذ هذا الإجراء الآن.", en: "This can't be done right now." },
  rate_limited: { ar: "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.", en: "Too many attempts. Wait a moment and try again." },
  unavailable: { ar: "الخدمة غير متاحة الآن. حاول بعد قليل.", en: "The service is unavailable right now. Try again shortly." },
  server: { ar: "حدث خطأ غير متوقع. حاول مرة أخرى.", en: "Something went wrong. Please try again." },
  timeout: { ar: "استغرق الطلب وقتًا طويلًا. حاول مرة أخرى.", en: "The request took too long. Please try again." },
  network: { ar: "تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.", en: "Couldn't connect. Check your connection and try again." },
  unknown: { ar: "حدث خطأ غير متوقع. حاول مرة أخرى.", en: "Something went wrong. Please try again." },
};

/** Words for one failure. Accepts a ServiceError, an ApiFailure or anything thrown */
export function errorMessage(error: unknown, locale: Locale): string {
  const f = isServiceError(error) || isFailure(error) ? error : null;
  if (!f) return BY_KIND.unknown[locale];
  if (f.code && BY_CODE[f.code]) return BY_CODE[f.code][locale];
  return BY_KIND[f.kind][locale];
}

/** "Try again in 42 seconds" for a rate-limited failure, else null */
export function retryMessage(error: unknown, locale: Locale): string | null {
  const seconds = isServiceError(error) || isFailure(error) ? error.retryAfter : undefined;
  if (!seconds) return null;
  return locale === "ar" ? `حاول مرة أخرى بعد ${seconds} ثانية.` : `Try again in ${seconds} seconds.`;
}

function isFailure(value: unknown): value is ApiFailure {
  return !!value && typeof value === "object" && (value as ApiFailure).ok === false && "kind" in value;
}
