import { describe, expect, it } from "vitest";
import { formatMoney, parseAmount } from "./money";

describe("parseAmount", () => {
  it.each([
    ["10", "1000"],
    ["10.5", "1050"],
    ["10.50", "1050"],
    ["10,50", "1050"],
    ["0.01", "1"],
    ["0,5", "50"],
    [" 25.00 ", "2500"],
    ["1234567890123456.78", "123456789012345678"],
  ])("turns %j into %j minor units", (input, cents) => {
    expect(parseAmount(input)).toBe(cents);
  });

  it.each(["", "abc", "-1", "0", "0.00", "1.234", "1.2.3", "1e3", "10.", ".5", "1 000", "1,000.00"])(
    "refuses %j",
    (input) => {
      expect(parseAmount(input)).toBeNull();
    },
  );

  it("refuses more digits than the API accepts", () => {
    expect(parseAmount("12345678901234567.00")).toBeNull();
  });
});

describe("formatMoney", () => {
  it("formats minor units in the given locale and currency", () => {
    expect(formatMoney("100000", "BRL", "en")).toBe("R$1,000.00");
    expect(formatMoney("100000", "BRL", "pt-BR").replace(/\s/g, " ")).toBe("R$ 1.000,00");
    expect(formatMoney("5", "USD", "en")).toBe("$0.05");
  });

  it("keeps the sign of a debit", () => {
    expect(formatMoney("-1050", "BRL", "en")).toBe("-R$10.50");
    expect(formatMoney("-5", "USD", "en")).toBe("-$0.05");
  });

  it("does not lose precision beyond what a JavaScript number holds", () => {
    expect(formatMoney("900719925474099312", "USD", "en")).toBe("$9,007,199,254,740,993.12");
  });
});
