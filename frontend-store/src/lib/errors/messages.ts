import { isServiceError } from "./service-error";

/**
 * Customer-facing words for every failure, in both languages. Specific codes first, then the kind. The API's own
 * message (English, sometimes technical) is never shown as is. Keep these plain and free of promises.
 */

type Words = Record<Locale, string>;

const BY_CODE: Record<string, Words> = {
  ACCOUNT_EXISTS: {
    ar: "لديك حساب بالفعل، سجّل دخولك",
    en: "You already have an account, log in",
  },
};

const BY_KIND: Record<ApiErrorKind, Words> = {
  validation: {
    ar: "راجع البيانات وحاول مرة أخرى",
    en: "Check your details and try again",
  },
  unauthorized: {
    ar: "انتهت جلستك، سجّل دخولك",
    en: "Session ended, please log in",
  },
  forbidden: { ar: "لا يمكنك تنفيذ هذا الإجراء", en: "You can't do this" },
  not_found: { ar: "لم نعثر على ما تبحث عنه", en: "We couldn't find that" },
  conflict: { ar: "لا يمكن تنفيذ هذا الآن", en: "This can't be done right now" },
  rate_limited: {
    ar: "محاولات كثيرة، انتظر قليلًا",
    en: "Too many attempts, wait a moment",
  },
  unavailable: {
    ar: "الخدمة غير متاحة الآن",
    en: "Service unavailable right now",
  },
  server: { ar: "حدث خطأ، حاول مرة أخرى", en: "Something went wrong, try again" },
  timeout: {
    ar: "استغرق الطلب وقتًا، حاول مجددًا",
    en: "It took too long, try again",
  },
  network: {
    ar: "تعذّر الاتصال، راجع الإنترنت",
    en: "No connection, check your internet",
  },
  unknown: { ar: "حدث خطأ، حاول مرة أخرى", en: "Something went wrong, try again" },
};

/** Words for one failure. Accepts a ServiceError, an ApiFailure or anything thrown */
export function errorMessage(error: unknown, locale: Locale): string {
  const f = isServiceError(error) || isFailure(error) ? error : null;
  if (!f) return BY_KIND.unknown[locale];
  if (f.code && BY_CODE[f.code]) return BY_CODE[f.code][locale];
  return BY_KIND[f.kind][locale];
}

/** An Arabic count with the right noun form: 1 → one, 2 → two, 3–10 → few (plural), 11+ → many (singular after the number) */
const arabicCount = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;

/**
 * "Try again in 45 seconds" / "in 5 minutes" / "in 2 hours" for a rate-limited failure, else null (no known wait).
 * Under a minute in seconds; then whole minutes, rounded up; from an hour, whole hours, rounded up.
 */
export function retryMessage(error: unknown, locale: Locale): string | null {
  const seconds = isServiceError(error) || isFailure(error) ? error.retryAfter : undefined;
  if (!seconds) return null;
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.ceil(seconds / 3600);
  if (locale === "ar") {
    const wait =
      seconds < 60
        ? arabicCount(seconds, "ثانية", "ثانيتين", "ثوانٍ", "ثانية")
        : minutes < 60
          ? arabicCount(minutes, "دقيقة", "دقيقتين", "دقائق", "دقيقة")
          : arabicCount(hours, "ساعة", "ساعتين", "ساعات", "ساعة");
    return `حاول مرة أخرى بعد ${wait}.`;
  }
  const [n, unit] = seconds < 60 ? [seconds, "second"] : minutes < 60 ? [minutes, "minute"] : [hours, "hour"];
  return `Try again in ${n} ${unit}${n === 1 ? "" : "s"}.`;
}

function isFailure(value: unknown): value is ApiFailure {
  return !!value && typeof value === "object" && (value as ApiFailure).ok === false && "kind" in value;
}
