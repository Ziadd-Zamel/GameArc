/** The code's shape: its letters and digits as one sign, so "AB12-CD34" and "9XYZ-00QQ" look the same */
const shape = (code: string) => code.replace(/[A-Za-z0-9]/g, "x");

/**
 * A supplier can deliver one package as several cards in a single line ("AAAA-BBBB + CCCC-DDDD"). Each becomes its own
 * code, only when all the parts have the same shape: anything else (a card number and its PIN, a code with a plus
 * in it) stays exactly as delivered.
 */
export function splitCodes(codes: string[]): string[] {
  return codes.flatMap((line) => {
    const parts = line
      .split(/\s+\+\s+|\s*[\r\n]+\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    const alike = parts.every((p) => p.length >= 8 && !/\s/.test(p) && shape(p) === shape(parts[0]));
    return parts.length > 1 && alike ? parts : [line];
  });
}
