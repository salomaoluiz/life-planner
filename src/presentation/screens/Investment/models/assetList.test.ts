import OwnerDTO from "@application/dto/user/OwnerDTO";
import {
  InvestmentAssetClass,
  InvestmentAssetStatus,
} from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  buildEntries,
  classTotals,
  filterAssets,
  labelOf,
  sortRows,
  summarizePortfolio,
} from "./assetList";

const owners = [
  new OwnerDTO({ id: "user", name: "Me", type: OwnerType.USER }),
  new OwnerDTO({ id: "fam", name: "Home", type: OwnerType.FAMILY }),
  new OwnerDTO({
    archived: true,
    id: "old",
    name: "Old",
    type: OwnerType.FAMILY,
  }),
];

function asset(
  id: string,
  overrides: Partial<InvestmentAsset> = {},
  position: Partial<InvestmentAsset["position"]> = {},
): InvestmentAsset {
  return {
    archivedAt: null,
    assetClass: InvestmentAssetClass.BR_STOCK,
    averageFxRate: null,
    brl: null,
    currency: "BRL",
    fixedIncome: null,
    fx: null,
    id,
    name: `Name ${id}`,
    operationCount: 1,
    operationsWithoutFxRate: 0,
    owner: OwnerType.USER,
    ownerId: "user",
    pendingEventSuggestions: 0,
    pendingFractionCount: 0,
    position: {
      averagePrice: null,
      cost: 1000,
      currentUnitPrice: null,
      currentValue: 1500,
      currentValueDate: null,
      openResult: 500,
      openResultPercent: 0.5,
      pendingFractions: [],
      quantity: "1",
      realizedResult: 0,
      ...position,
    },
    priceSource: null,
    quote: null,
    status: InvestmentAssetStatus.ACTIVE,
    ticker: id.toUpperCase(),
    ...overrides,
  };
}

function rowsOf(...assets: InvestmentAsset[]) {
  return filterAssets(assets, owners, "ALL", "");
}

const usd = asset(
  "vt",
  {
    assetClass: InvestmentAssetClass.FOREIGN_STOCK,
    brl: {
      cost: 4000,
      marketValue: 5000,
      result: 1000,
      resultFromAsset: 800,
      resultFromFx: 200,
      resultPercent: 0.25,
    },
    currency: "USD",
  },
  { currentValue: 900 },
);

describe("summarizePortfolio AND classTotals", () => {
  it("SHOULD add BRL values only (a USD asset through brl) AND count no value as its cost", () => {
    const rows = rowsOf(
      asset("a"),
      usd,
      asset(
        "n",
        {},
        { currentValue: null, openResult: null, openResultPercent: null },
      ),
    );

    expect(summarizePortfolio(rows)).toEqual({
      cost: 6000,
      current: 7500,
      hasValue: true,
      result: 1500,
      resultPercent: 0.25,
    });
  });

  it("SHOULD give no percent WHEN no asset has a value", () => {
    const rows = rowsOf(
      asset(
        "n",
        {},
        { currentValue: null, openResult: null, openResultPercent: null },
      ),
    );

    expect(summarizePortfolio(rows)).toMatchObject({
      current: 1000,
      hasValue: false,
      resultPercent: null,
    });
    expect(summarizePortfolio([])).toMatchObject({
      current: 0,
      resultPercent: null,
    });
  });

  it("SHOULD total per class in order with shares that add up to 1", () => {
    const totals = classTotals(
      rowsOf(
        asset("b", { assetClass: InvestmentAssetClass.BR_REIT }),
        asset("a"),
        usd,
      ),
    );

    expect(totals.map((total) => total.assetClass)).toEqual([
      "BR_STOCK",
      "BR_REIT",
      "FOREIGN_STOCK",
    ]);
    expect(totals[2]).toMatchObject({ count: 1, current: 5000, result: 1000 });
    expect(totals.reduce((sum, total) => sum + total.share, 0)).toBeCloseTo(1);
    expect(classTotals([])).toEqual([]);
    expect(
      classTotals(rowsOf(asset("z", {}, { cost: 0, currentValue: 0 })))[0]
        .share,
    ).toBe(0);
  });
});

describe("sortRows", () => {
  const rows = rowsOf(
    asset("b", {}, { currentValue: 1000, openResultPercent: 0.1 }),
    asset("a", {}, { currentValue: 1000, openResultPercent: 0.3 }),
    asset("c", {}, { currentValue: 2000, openResultPercent: null }),
    asset("d", {}, { currentValue: null, openResultPercent: null }),
  );

  function ids(sort: "NAME" | "RESULT" | "VALUE") {
    return sortRows(rows, sort).map((row) => row.asset.id);
  }

  it("SHOULD sort by value descending with ties by label (no value counts as cost)", () => {
    expect(ids("VALUE")).toEqual(["c", "a", "b", "d"]);
  });

  it("SHOULD sort by result percent descending with null last", () => {
    expect(ids("RESULT")).toEqual(["a", "b", "c", "d"]);
  });

  it("SHOULD sort by name", () => {
    expect(ids("NAME")).toEqual(["a", "b", "c", "d"]);
  });
});

describe("buildEntries", () => {
  function base() {
    const rows = rowsOf(
      asset("a"),
      asset("c"),
      asset("b", { assetClass: InvestmentAssetClass.BR_REIT }),
      usd,
    );

    return {
      classFilter: null as InvestmentAssetClass | null,
      collapsed: [] as InvestmentAssetClass[],
      rows,
      sort: "VALUE" as const,
      totals: classTotals(rows),
    };
  }
  function run(overrides: Partial<ReturnType<typeof base>> = {}) {
    const { rows, ...options } = { ...base(), ...overrides };

    return buildEntries(rows, options);
  }

  it("SHOULD emit header, columns, rows AND footer per class in order", () => {
    expect(run().map((entry) => entry.key)).toEqual([
      "block-BR_STOCK",
      "columns-BR_STOCK",
      "a",
      "c",
      "footer-BR_STOCK",
      "block-BR_REIT",
      "columns-BR_REIT",
      "b",
      "footer-BR_REIT",
      "block-FOREIGN_STOCK",
      "columns-FOREIGN_STOCK",
      "vt",
      "footer-FOREIGN_STOCK",
    ]);
  });

  it("SHOULD emit only the header WHEN collapsed", () => {
    const keys = run({ collapsed: [InvestmentAssetClass.BR_STOCK] }).map(
      (entry) => entry.key,
    );

    expect(keys.slice(0, 2)).toEqual(["block-BR_STOCK", "block-BR_REIT"]);
    expect(keys).not.toContain("columns-BR_STOCK");
  });

  it("SHOULD list only the filtered class", () => {
    expect(
      run({ classFilter: InvestmentAssetClass.BR_REIT }).map(
        (entry) => entry.key,
      ),
    ).toEqual(["block-BR_REIT", "columns-BR_REIT", "b", "footer-BR_REIT"]);
  });

  it("SHOULD keep the class totals of the whole list WHEN the search narrows the rows", () => {
    const all = rowsOf(asset("a"), asset("c"));
    const [header] = run({ rows: all.slice(0, 1), totals: classTotals(all) });

    expect(header).toMatchObject({
      kind: "blockHeader",
      matched: 1,
      total: { count: 2 },
    });
  });

  it("SHOULD return nothing for no assets", () => {
    expect(run({ rows: [], totals: [] })).toEqual([]);
  });
});

describe("filterAssets", () => {
  const assets = [
    asset("a"),
    asset("fam1", { owner: OwnerType.FAMILY, ownerId: "fam" }),
    asset("old1", { owner: OwnerType.FAMILY, ownerId: "old" }),
  ];

  it("SHOULD hide archived families under All but show them when chosen", () => {
    expect(
      filterAssets(assets, owners, "ALL", "").map((r) => r.asset.id),
    ).toEqual(["a", "fam1"]);
    expect(
      filterAssets(assets, owners, "old", "").map((r) => r.asset.id),
    ).toEqual(["old1"]);
  });

  it("SHOULD filter by owner AND label the owner", () => {
    const rows = filterAssets(assets, owners, "fam", "");

    expect(rows.map((row) => row.asset.id)).toEqual(["fam1"]);
    expect(rows[0].ownerLabel).toEqual({ family: "Home" });
    expect(filterAssets(assets, owners, "user", "")[0].ownerLabel).toBe(
      "personal",
    );
  });

  it("SHOULD search ticker and name ignoring case and accents", () => {
    const list = [
      asset("itsa4", { name: "Itaúsa PN" }),
      asset("wege3", { name: "WEG ON" }),
      asset("p", { name: "Options", ticker: null }),
    ];

    expect(
      filterAssets(list, owners, "ALL", "ITAU").map((r) => r.asset.id),
    ).toEqual(["itsa4"]);
    expect(filterAssets(list, owners, "ALL", "wege").length).toBe(1);
    expect(filterAssets(list, owners, "ALL", "  ").length).toBe(3);
  });

  it("SHOULD label an asset by ticker, or by name without one", () => {
    expect(labelOf(asset("x"))).toBe("X");
    expect(labelOf(asset("x", { ticker: null }))).toBe("Name x");
  });

  it("SHOULD treat an unknown owner as personal", () => {
    expect(
      filterAssets([asset("z", { ownerId: "ghost" })], owners, "ghost", "")[0]
        .ownerLabel,
    ).toBe("personal");
  });
});
