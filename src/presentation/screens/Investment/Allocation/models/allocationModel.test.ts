import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  InvestmentAllocation,
  InvestmentContributionBlock,
} from "@domain/entities/investment/InvestmentEntities";

import {
  clampScore,
  formatBp,
  formatPp,
  furthestFromTarget,
  parseMoneyToCents,
  parsePercentToBp,
  purchaseQuantity,
  toClassRows,
} from "./allocationModel";

const allocation = {
  classes: [
    {
      assetClass: InvestmentAssetClass.BR_STOCK,
      currentBp: 3800,
      gapCents: -300000,
      status: "ABOVE",
      targetBp: 3500,
      valueCents: 4560000,
    },
    {
      assetClass: InvestmentAssetClass.BR_REIT,
      currentBp: 2400,
      gapCents: 720000,
      status: "BELOW",
      targetBp: 3000,
      valueCents: 2880000,
    },
    {
      assetClass: InvestmentAssetClass.PRIVATE,
      currentBp: null,
      gapCents: null,
      status: "NO_TARGET",
      targetBp: null,
      valueCents: 300000,
    },
  ],
} as InvestmentAllocation;

describe("formatting", () => {
  it("SHOULD format basis points with one decimal AND p.p. with a sign", () => {
    expect(formatBp(2754, "en-US")).toBe("27.5%");
    expect(formatBp(3000, "pt-BR")).toMatch(/^30,0\s?%$/);
    expect(formatPp(-600, "en-US")).toBe("−6.0");
    expect(formatPp(300, "pt-BR")).toBe("+3,0");
  });
});

describe("parsing", () => {
  it.each([
    ["10.000,50", 1000050],
    ["R$ 10.000", 1000000],
    ["10000.5", 1000050],
    ["500", 50000],
  ])("SHOULD read %s as %d cents", (text, cents) => {
    expect(parseMoneyToCents(text)).toBe(cents);
  });

  it.each(["", "abc", "0", "0,00"])("SHOULD refuse %p as an amount", (text) => {
    expect(parseMoneyToCents(text)).toBeNull();
  });

  it("SHOULD read a percent target, a blank AND an invalid one", () => {
    expect(parsePercentToBp("35")).toBe(3500);
    expect(parsePercentToBp("12,5%")).toBe(1250);
    expect(parsePercentToBp("  ")).toBeNull();
    expect(parsePercentToBp("0")).toBeNaN();
    expect(parsePercentToBp("101")).toBeNaN();
    expect(parsePercentToBp("x")).toBeNaN();
  });

  it("SHOULD keep a score between 0 and 10", () => {
    expect(clampScore(-3)).toBe(0);
    expect(clampScore(11)).toBe(10);
    expect(clampScore(6.4)).toBe(6);
  });
});

describe("class rows AND furthest", () => {
  it("SHOULD draw the bar and the marker as shares of the whole", () => {
    const [stock, , outside] = toClassRows(allocation);

    expect(stock).toMatchObject({ bar: 0.38, mark: 0.35 });
    expect(outside).toMatchObject({ bar: 0, mark: 0, status: "NO_TARGET" });
  });

  it("SHOULD list the classes furthest from the target, ignoring the ones inside 1 p.p.", () => {
    const result = furthestFromTarget([
      ...allocation.classes,
      {
        assetClass: InvestmentAssetClass.FIXED_INCOME,
        currentBp: 1550,
        gapCents: 0,
        status: "ON_TARGET",
        targetBp: 1500,
        valueCents: 0,
      },
    ]);

    expect(result.map((item) => [item.assetClass, item.differenceBp])).toEqual([
      ["BR_REIT", -600],
      ["BR_STOCK", 300],
    ]);
  });
});

describe("purchaseQuantity", () => {
  const block = {
    amountCents: 700000,
    assetClass: InvestmentAssetClass.BR_REIT,
    kind: "ASSET",
    reason: { classCurrentBp: 0, classTargetBp: 0 },
    unitPrice: { asOf: null, currency: "BRL", value: "105.40" },
  } as InvestmentContributionBlock;

  it("SHOULD divide the amount by the price with up to 8 decimals", () => {
    expect(purchaseQuantity(block)).toBe("66.41366223");
  });

  it("SHOULD use the amount in dollars for a USD asset", () => {
    expect(
      purchaseQuantity({
        ...block,
        amountUsd: "555.56",
        unitPrice: { asOf: null, currency: "USD", value: "500" },
      }),
    ).toBe("1.11112");
  });

  it("SHOULD answer empty without a usable price", () => {
    expect(purchaseQuantity({ ...block, unitPrice: undefined })).toBe("");
    expect(
      purchaseQuantity({
        ...block,
        unitPrice: { asOf: null, currency: "BRL", value: "0" },
      }),
    ).toBe("");
  });
});
