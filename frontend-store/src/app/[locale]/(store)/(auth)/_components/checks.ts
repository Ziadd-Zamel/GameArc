/*
 * The browser-side checks of the sign-in forms, before anything is sent (the API checks again and its field errors
 * are shown the same way). Each returns a message key under Store.auth.errors, or null when the value is fine. Every
 * field has its own "empty" message, so the customer always knows what to type.
 * The rules match the API's (lib/schemas/shared.schema.ts): a normal email, a password of 8 to 128 characters (a new one also needs a letter and a number; the store adds this rule, the API
 * does not check it yet), an
 * Egyptian mobile (01 and ten digits), a name of 2 to 100 characters, a 6-digit code.
 */
export type CheckKey =
  | "emailRequired"
  | "email"
  | "passwordRequired"
  | "passwordShort"
  | "passwordLong"
  | "passwordMix"
  | "nameRequired"
  | "name"
  | "phoneRequired"
  | "phone"
  | "code"
  | "confirmRequired"
  | "mismatch";

export const checkEmail = (v: string): CheckKey | null =>
  !v.trim() ? "emailRequired" : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "email";

/** A new password: 8 to 128 characters with at least one letter (any language) and one number */
export const checkPassword = (v: string): CheckKey | null =>
  !v
    ? "passwordRequired"
    : v.length < 8
      ? "passwordShort"
      : v.length > 128
        ? "passwordLong"
        : !/\p{L}/u.test(v) || !/\p{N}/u.test(v)
          ? "passwordMix"
          : null;

/** Login: only that a password was typed (the API answers whether it is right) */
export const checkPasswordFilled = (v: string): CheckKey | null => (v ? null : "passwordRequired");

export const checkName = (v: string): CheckKey | null => {
  const n = v.trim().length;
  return !n ? "nameRequired" : n < 2 || n > 100 ? "name" : null;
};

export const checkPhone = (v: string): CheckKey | null => {
  const p = v.replace(/[\s-]/g, "").replace(/^(\+20|0020)/, "0");
  return !p ? "phoneRequired" : /^01[0125]\d{8}$/.test(p) ? null : "phone";
};

export const checkCode = (v: string): CheckKey | null => (/^\d{6}$/.test(v) ? null : "code");

export const checkConfirm = (confirm: string, password: string): CheckKey | null =>
  !confirm ? "confirmRequired" : confirm !== password ? "mismatch" : null;

/** Puts the cursor in the first refused field, and brings it into view (the button can be far below it) */
export function focusFirstInvalid(form: HTMLFormElement) {
  // Once the fields are marked
  setTimeout(() => form.querySelector<HTMLElement>('input[aria-invalid="true"]')?.focus());
}
