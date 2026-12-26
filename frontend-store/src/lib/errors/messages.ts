import { isServiceError } from "./service-error";

/**
 * Customer-facing words for every failure, in both languages. Specific codes first, then the kind. The API's own
 * message (English, sometimes technical) is never shown as is. Keep these plain and free of promises.
 */

type Words = Record<Locale, string>;

const BY_CODE: Record<string, Words> = {
  ACCOUNT_EXISTS: {
    ar: "البريد أو رقم الموبايل مسجّل بحساب بالفعل. سجّل دخولك، أو استخدم بريدًا ورقمًا آخرين",
    en: "This email or phone already has an account. Log in, or use a different email and phone",
  },
  OUT_OF_STOCK: {
    ar: "الباقة غير متوفرة الآن، اختر باقة أخرى",
    en: "This package is out of stock, pick another one",
  },
  PRICE_CHANGED: {
    ar: "سعر الباقة تغيّر، اطلبها من جديد بالسعر الحالي",
    en: "The price of this package changed, order it again at the current price",
  },
  COUPON_INVALID: { ar: "كود الخصم غير صحيح", en: "This discount code isn't valid" },
  COUPON_EXPIRED: { ar: "انتهت مدة كود الخصم", en: "This discount code has ended" },
  COUPON_USED_UP: { ar: "انتهت مرات استخدام كود الخصم", en: "This discount code is used up" },
  COUPON_USED_BY_YOU: {
    ar: "استخدمت كود الخصم هذا من قبل",
    en: "You already used this discount code",
  },
  COUPON_MIN_ORDER: {
    ar: "قيمة الطلب أقل من المطلوب لكود الخصم",
    en: "This order is too small for the discount code",
  },
  COUPON_NOT_FOR_THIS: {
    ar: "كود الخصم لا يعمل على هذه الباقة",
    en: "This discount code doesn't work on this package",
  },
  DOUBLE_USED: {
    ar: "حصلت على عرض الشحن الدبل هذا من قبل، وهو مرة واحدة لكل حساب",
    en: "You already had this double top-up. It is once per account",
  },
  DOUBLE_GAME_ACCOUNT: {
    ar: "عرض الشحن الدبل هذا مستخدم من قبل لحساب اللعبة هذا، وهو مرة واحدة لكل حساب",
    en: "This game account already used this double top-up. It is once per account",
  },
  DOUBLE_UNPAID: {
    ar: "لديك طلب بهذا العرض لم تدفعه بعد. ادفعه أو ألغِه أولًا",
    en: "You have an unpaid order with this offer. Pay it or cancel it first",
  },
  ALREADY_REVIEWED: { ar: "قيّمت هذا الطلب من قبل", en: "You already reviewed this order" },
  SERVER_OUTDATED: {
    ar: "ارجع إلى صفحة المنتج واختر السيرفر من جديد",
    en: "Go back to the product and choose the server again",
  },
  UNPAID_LIMIT: {
    ar: "لديك طلبات كثيرة لم تُدفع، ادفعها أو ألغِها من حسابك أولًا",
    en: "You have too many unpaid orders. Pay or cancel them from your account first",
  },
  ORDERS_PAUSED: {
    ar: "استقبال الطلبات متوقف مؤقتًا، حاول لاحقًا",
    en: "Orders are paused for now, try again later",
  },
  PAYMENT_UNAVAILABLE: {
    ar: "الدفع غير متاح لهذا الطلب، تواصل معنا",
    en: "This order can't be paid online, contact us",
  },
  NOT_SOLD_HERE: {
    ar: "هذه الباقة غير متاحة في بلدك",
    en: "This package isn't sold in your country",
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
