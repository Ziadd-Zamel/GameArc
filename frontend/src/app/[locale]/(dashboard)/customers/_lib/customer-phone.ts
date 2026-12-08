/** "+201012345678" with zone +20 → "1012345678" (the part the form edits). */
export function toLocalPhone(phone: string | null, dialCode: string) {
  if (!phone) return "";
  return phone.startsWith(dialCode) ? phone.slice(dialCode.length) : phone;
}

/** "01012345678" with zone +20 → "+201012345678". The trunk 0 people type at home is dropped. Empty → null (removes the phone). */
export function toFullPhone(localPhone: string, dialCode: string) {
  const digits = localPhone.replace(/\D/g, "").replace(/^0+/, "");
  return digits ? `${dialCode}${digits}` : null;
}
