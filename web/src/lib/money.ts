// Money crosses the API as a string of an integer in minor units. It never becomes a
// JavaScript number here: a number cannot hold every amount the API accepts.

const AMOUNT_INPUT = /^(\d+)(?:[.,](\d{1,2}))?$/;
const MAX_MINOR_DIGITS = 18;

// What a person typed ("10.50", "10,5") as minor units ("1050"), or null when it is not a
// positive amount with at most two decimal places.
export function parseAmount(input: string): string | null {
  const match = AMOUNT_INPUT.exec(input.trim());
  if (!match) {
    return null;
  }
  const minor = BigInt(match[1]! + (match[2] ?? "").padEnd(2, "0"));
  if (minor <= 0n) {
    return null;
  }
  const digits = minor.toString();
  return digits.length > MAX_MINOR_DIGITS ? null : digits;
}

export function formatMoney(minorUnits: string, currency: string, locale: string): string {
  const value = BigInt(minorUnits);
  const absolute = (value < 0n ? -value : value).toString().padStart(3, "0");
  const decimal = `${value < 0n ? "-" : ""}${absolute.slice(0, -2)}.${absolute.slice(-2)}`;
  // A decimal string is formatted exactly; a number would be rounded to 53 bits first.
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(decimal as unknown as number);
}
