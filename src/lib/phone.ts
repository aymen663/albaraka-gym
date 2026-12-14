/**
 * Normalizes phone numbers so "+216 24 819 402", "21624819402",
 * "00216 24 819 402", and local 8-digit Tunisian numbers like "24 819 402"
 * resolve to the same canonical digits key.
 */
export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.length === 8) {
    digits = `216${digits}`;
  }
  return digits;
}
