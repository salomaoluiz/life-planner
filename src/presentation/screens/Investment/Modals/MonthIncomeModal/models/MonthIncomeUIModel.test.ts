import {
  InvestmentAssetClass,
  InvestmentIncomeStatus,
  InvestmentIncomeType,
} from "@domain/entities/investment/enums";
import {
  InvestmentIncome,
  InvestmentIncomeLookupAsset,
} from "@domain/entities/investment/InvestmentEntities";

import MonthIncomeUIModel from "./MonthIncomeUIModel";

const TODAY = "2026-12-10";

function asset(
  overrides: Partial<InvestmentIncomeLookupAsset> = {},
): InvestmentIncomeLookupAsset {
  return {
    assetClass: InvestmentAssetClass.BR_REIT,
    id: "asset-1",
    name: "Fund",
    ticker: "HGLG11",
    ...overrides,
  };
}
function income(overrides: Partial<InvestmentIncome> = {}): InvestmentIncome {
  return {
    assetId: "asset-1",
    currency: "BRL",
    estimatedGross: 0,
    estimatedWithheld: 0,
    id: "inc-1",
    netAmount: 1000,
    overdue: false,
    paymentDate: "2026-12-20",
    status: InvestmentIncomeStatus.PLANNED,
    type: InvestmentIncomeType.YIELD,
    withFinance: true,
    withholdingRate: "0",
    ...overrides,
  };
}
function model(items: InvestmentIncome[], assets = [asset()]) {
  return new MonthIncomeUIModel(items, assets, TODAY, "en-US");
}

describe("groups", () => {
  it("SHOULD put a planned past row in late, today and future in to receive, received in received", () => {
    const result = model([
      income({ id: "late", paymentDate: "2026-12-09" }),
      income({ id: "today", paymentDate: TODAY }),
      income({ id: "future", paymentDate: "2026-12-20" }),
      income({
        id: "done",
        paymentDate: "2026-12-01",
        status: InvestmentIncomeStatus.RECEIVED,
      }),
    ]);

    expect(result.late.map((row) => row.id)).toEqual(["late"]);
    expect(result.toReceive.map((row) => row.id)).toEqual(["today", "future"]);
    expect(result.received.map((row) => row.id)).toEqual(["done"]);
  });

  it("SHOULD order late oldest first, to receive by date AND received newest first", () => {
    const result = model([
      income({ id: "l2", paymentDate: "2026-12-08" }),
      income({ id: "l1", paymentDate: "2026-12-02" }),
      income({ id: "t2", paymentDate: "2026-12-25" }),
      income({ id: "t1", paymentDate: "2026-12-12" }),
      income({
        id: "r1",
        paymentDate: "2026-12-01",
        status: InvestmentIncomeStatus.RECEIVED,
      }),
      income({
        id: "r2",
        paymentDate: "2026-12-05",
        status: InvestmentIncomeStatus.RECEIVED,
      }),
    ]);

    expect(result.late.map((row) => row.id)).toEqual(["l1", "l2"]);
    expect(result.toReceive.map((row) => row.id)).toEqual(["t1", "t2"]);
    expect(result.received.map((row) => row.id)).toEqual(["r2", "r1"]);
  });

  it("SHOULD be empty only WHEN there is no row", () => {
    expect(model([]).isEmpty).toBe(true);
    expect(model([income()]).isEmpty).toBe(false);
  });
});

describe("rows", () => {
  it("SHOULD label with the ticker, else the name, else a placeholder WHEN the asset is not in the lookups", () => {
    const result = model(
      [
        income({ assetId: "asset-1", id: "a" }),
        income({ assetId: "asset-2", id: "b" }),
        income({ assetId: "asset-3", id: "c" }),
      ],
      [asset(), asset({ id: "asset-2", name: "CDB", ticker: undefined })],
    );

    expect(result.toReceive.map((row) => row.label)).toEqual([
      "HGLG11",
      "CDB",
      "—",
    ]);
  });

  it("SHOULD flag recurring rows by seriesId AND allow confirming only planned ones", () => {
    const result = model([
      income({ id: "series", seriesId: "series-1" }),
      income({
        id: "done",
        status: InvestmentIncomeStatus.RECEIVED,
      }),
    ]);

    expect(result.toReceive[0]).toMatchObject({
      canConfirm: true,
      id: "series",
      recurring: true,
    });
    expect(result.toReceive[0].typeKey).toBe("investment.income.types.YIELD");
    expect(result.toReceive[0].dateLabel).toBe("12/20/2026");
    expect(result.received[0]).toMatchObject({
      canConfirm: false,
      recurring: false,
    });
  });
});
