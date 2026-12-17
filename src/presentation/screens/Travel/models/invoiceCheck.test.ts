import { ClosingRow } from "@domain/entities/travel/TripClosingEntities";

import {
  baseFromRate,
  iofFor,
  isValidRate,
  parseIofBp,
  rowBases,
  totalsOf,
} from "./invoiceCheck";

function row(id: string, original: number, paid = false): ClosingRow {
  return {
    date: "2027-03-01",
    description: id,
    fxRate: "6.200000",
    id,
    invoicePaid: paid,
    originalAmount: original,
    originalCurrency: "EUR",
    value: Math.round(original * 6.2),
  };
}

const ROWS = [8640, 2800, 1490, 2250, 960].map((amount, index) =>
  row(`r${index}`, amount),
);

describe("invoiceCheck", () => {
  it("SHOULD compute the bases of the same-rate mode half up", () => {
    expect(
      ROWS.map((item) =>
        baseFromRate(item.originalAmount as number, "EUR", "6.28"),
      ),
    ).toEqual([54259, 17584, 9357, 14130, 6029]);
  });

  it("SHOULD compute the IOF per row", () => {
    expect(iofFor(54259, 350)).toBe(1899);
    expect(iofFor(9357, 350)).toBe(327);
    expect(iofFor(100, 0)).toBe(0);
  });

  it("SHOULD total the rows like the server", () => {
    const bases = rowBases(ROWS, "RATE", "6,28", {});
    const totals = totalsOf(ROWS, bases, 350);

    expect(totals).toMatchObject({
      base: 101359,
      differenceBp: 483,
      effectiveRate: "6.499752",
      estimated: 100068,
      iof: 3547,
      real: 104906,
    });
  });

  it("SHOULD use the typed value per row and keep a paid row as it is", () => {
    const rows = [row("a", 1000), row("b", 1000, true)];
    const bases = rowBases(rows, "ROWS", "", { a: 5000 });

    expect(bases).toEqual({ a: 5000, b: 6200 });
    expect(totalsOf(rows, bases, 350)).toMatchObject({
      iof: 175,
      real: 5175 + 6200,
    });
  });

  it("SHOULD parse the IOF % and validate the rate", () => {
    expect(parseIofBp("3,5")).toBe(350);
    expect(parseIofBp("20")).toBe(2000);
    expect(parseIofBp("21")).toBeNull();
    expect(parseIofBp("x")).toBeNull();
    expect(isValidRate("6,28")).toBe(true);
    expect(isValidRate("0")).toBe(false);
    expect(isValidRate("")).toBe(false);
  });
});
