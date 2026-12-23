/** Digits typed on an Arabic or Persian keyboard (٠١٢, ۰۱۲) as 0-9 */
export const latinDigits = (v: string) =>
  v
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
