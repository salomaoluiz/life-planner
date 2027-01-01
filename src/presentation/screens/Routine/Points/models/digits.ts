// Only digits (up to 7, the length of 1 000 000), so a points field never holds a sign, a dot or a letter.
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 7);
}
