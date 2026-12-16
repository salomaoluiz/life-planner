import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";

import {
  boughtPercent,
  factorOf,
  parseRate,
  previewPurchase,
  rateOf,
  versusTodayOf,
} from "./currencyModel";

const view: CurrencyView = {
  average: "5.620000",
  currency: "USD",
  diffBp: -204,
  exchangeResult: null,
  held: 50000,
  heldBrl: 281000,
  leftover: null,
  plan: {
    alertRate: null,
    bought: 50000,
    finished: false,
    left: 100000,
    monthsLeft: 5,
    perMonth: 20000,
    target: 150000,
  },
  purchases: [
    {
      date: "2026-10-15",
      fee: 0,
      fromAccountName: "Checking",
      paid: 281000,
      rate: "5.620000",
      received: 50000,
      toAccountId: "w1",
      transferId: "t1",
      waitingAmount: false,
    },
    {
      date: "2026-10-16",
      fee: 0,
      fromAccountName: null,
      paid: 1000,
      rate: null,
      received: null,
      toAccountId: "w1",
      transferId: "t2",
      waitingAmount: true,
    },
  ],
  readOnly: false,
  todayRate: "5.710000",
  todayRateDate: "2026-12-15",
  unmarkedTripTransfers: 0,
  wallets: [
    {
      accountId: "w1",
      archived: false,
      average: "5.620000",
      balance: 50000,
      name: "Dólares",
      openingBalance: 10000,
      openingRate: "5.400000",
      openingRateManual: false,
      owner: "USER",
      ownerName: null,
      purchaseCount: 1,
      type: "CASH",
    },
  ],
};

describe("currencyModel", () => {
  it("SHOULD compute the rate of a purchase with the fee (R$ 2,780 + 30 for USD 500 = 5.62)", () => {
    expect(rateOf(278000, 3000, 50000, "USD")).toBeCloseTo(5.62, 6);
    expect(rateOf(1, 0, 0, "USD")).toBeNull();
    expect(factorOf("JPY")).toBe(1);
    expect(factorOf("USD")).toBe(100);
  });

  it("SHOULD preview the averages, the plan and the rate against today", () => {
    const preview = previewPurchase(
      view,
      { fee: 3000, paid: 278000, received: 50000, walletAccountId: "w1" },
      5,
    );

    expect(preview.rate).toBeCloseTo(5.62, 6);
    // opening 100 × 5.40 + 2,810 → 3,350 for 600
    expect(preview.walletBefore).toBeCloseTo(5.5833, 3);
    expect(preview.walletAfter).toBeCloseTo((540 + 2810 + 2810) / 1100, 4);
    expect(preview.tripAfter).toBeCloseTo(preview.walletAfter ?? 0, 6);
    expect(preview.leftAfter).toBe(50000);
    expect(preview.perMonthAfter).toBe(10000);
    expect(preview.versusToday).toBeCloseTo(-1.6, 1);
  });

  it("SHOULD preview nothing WHEN nothing was received AND without a plan", () => {
    const preview = previewPurchase(
      { ...view, plan: null, todayRate: null },
      { fee: 0, paid: 1000, received: 0 },
      1,
    );

    expect(preview).toMatchObject({
      leftAfter: null,
      perMonthAfter: null,
      rate: null,
      versusToday: null,
    });
  });

  it("SHOULD word the chip as below or above AND round the share bought", () => {
    expect(versusTodayOf(-204)).toEqual({ below: true, percent: 2 });
    expect(versusTodayOf(155)).toEqual({ below: false, percent: 1.6 });
    expect(versusTodayOf(null)).toBeNull();
    expect(boughtPercent({ bought: 90000, target: 150000 })).toBe(60);
    expect(boughtPercent({ bought: 200000, target: 150000 })).toBe(100);
    expect(boughtPercent({ bought: 1, target: 0 })).toBe(0);
  });

  it("SHOULD parse a typed rate with comma or dot AND refuse zero or text", () => {
    expect(parseRate("5,5")).toBe("5.500000");
    expect(parseRate(" 5.48 ")).toBe("5.480000");
    expect(parseRate("0")).toBeNull();
    expect(parseRate("abc")).toBeNull();
  });
});
