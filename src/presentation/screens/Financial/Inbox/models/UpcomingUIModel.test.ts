import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import {
  UpcomingInboxItemEntity,
  UpcomingInboxOriginEntity,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";

import UpcomingUIModel from "./UpcomingUIModel";

function item(
  overrides: Partial<UpcomingInboxItemEntity>,
): UpcomingInboxItemEntity {
  return {
    accountId: "acc-1",
    amount: 1000,
    assetId: null,
    categoryId: null,
    date: new Date(2027, 0, 10).toISOString(),
    description: "Installment",
    estimated: false,
    key: "FINANCING:fin-1:2027-01",
    kind: "EXPENSE",
    month: "2027-01",
    originId: "fin-1",
    owner: "USER" as never,
    ownerId: "owner-1",
    source: "FINANCING",
    toAccountId: null,
    ...overrides,
  };
}

function origin(
  overrides: Partial<UpcomingInboxOriginEntity>,
): UpcomingInboxOriginEntity {
  return {
    amount: 0,
    color: null,
    count: 0,
    current: { inboxItemId: null, month: "2026-12", state: "NONE" },
    estimated: false,
    firstMonth: null,
    icon: null,
    lastMonth: null,
    name: "Apartment",
    next: null,
    originId: "fin-1",
    ownerId: "owner-1",
    source: "FINANCING",
    ...overrides,
  };
}

const items = [
  item({ amount: 1000, key: "F-1", month: "2027-01" }),
  item({
    amount: 500,
    date: new Date(2027, 0, 5).toISOString(),
    key: "G-1",
    month: "2027-01",
    originId: "goal-1",
    source: "GOAL",
  }),
  item({
    amount: 2000,
    date: new Date(2027, 1, 10).toISOString(),
    key: "F-2",
    month: "2027-02",
  }),
  item({
    amount: 300,
    estimated: true,
    key: "R-1",
    month: "2027-03",
    originId: "owner-1",
    source: "REINVESTMENT",
  }),
];
const dto = new InboxUpcomingDTO({
  from: "2027-01",
  fxMissingCount: 1,
  items,
  origins: [
    origin({ name: "Apartment", originId: "fin-1" }),
    origin({ name: null, originId: "owner-1", source: "REINVESTMENT" }),
  ],
  to: "2027-12",
  totals: {
    amount: 3800,
    byMonth: [],
    bySource: { FINANCING: 3000, GOAL: 500, REINVESTMENT: 300 },
    count: 4,
  },
});

function build(
  filter: ConstructorParameters<typeof UpcomingUIModel>[1]["filter"],
) {
  return new UpcomingUIModel(dto, { filter, languageTag: "en-US" });
}

function model(filter: Parameters<typeof build>[0] = "all") {
  return build(filter);
}

describe("UpcomingUIModel", () => {
  it("SHOULD group the rows by month, omit empty months AND keep the total equal to the rows", () => {
    const result = model();

    expect(result.groups.map((group) => group.month)).toEqual([
      "2027-01",
      "2027-02",
      "2027-03",
    ]);
    expect(result.groups[0].total).toBe(1500);
    expect(result.groups[0].title).toBe("January 2027");
    expect(result.total).toBe(3800);
    expect(result.count).toBe(4);
    expect(
      result.groups
        .flatMap((group) => group.rows)
        .reduce((sum, row) => sum + row.amount, 0),
    ).toBe(result.total);
  });

  it("SHOULD build one bar per month of the horizon with the stacked origin types", () => {
    const result = model();

    expect(result.bars).toHaveLength(12);
    expect(result.bars[0].stacks).toEqual({
      FINANCING: 1000,
      GOAL: 500,
      REINVESTMENT: 0,
    });
    expect(result.bars[11].total).toBe(0);
    expect(result.maxBar).toBe(2000);
    expect(result.axis[0]).toBe("Jan");
    expect(result.axis[result.axis.length - 1]).toBe("Dec");
  });

  it("SHOULD filter the list, the bars, the legend AND the total by origin type", () => {
    const result = model("GOAL");

    expect(result.count).toBe(1);
    expect(result.total).toBe(500);
    expect(result.legend.map((entry) => entry.source)).toEqual(["GOAL"]);
    expect(result.bars[1].total).toBe(0);
    expect(result.summaryLabel).toEqual({
      textKey: "financial.inbox.upcoming.filter.goal",
    });
  });

  it("SHOULD add a chip with the origin name when filtered by one origin", () => {
    const result = model("origin:fin-1");

    expect(result.total).toBe(3000);
    expect(result.chips).toHaveLength(5);
    expect(result.chips[4]).toMatchObject({
      testID: "origin",
      text: "Apartment",
    });
    expect(result.summaryLabel).toEqual({ text: "Apartment" });
  });

  it("SHOULD label the reinvestment origin by its type (it has no name)", () => {
    const result = model("origin:owner-1");

    expect(result.chips[4].textKey).toBe(
      "financial.inbox.upcoming.filter.reinvestment",
    );
    expect(result.legend[0].estimated).toBe(true);
  });

  it("SHOULD be empty for a filter with no item AND for an empty payload", () => {
    expect(model("origin:unknown").isEmpty).toBe(true);

    const empty = new UpcomingUIModel(
      new InboxUpcomingDTO({
        from: "",
        fxMissingCount: 0,
        items: [],
        origins: [],
        to: "",
        totals: {
          amount: 0,
          byMonth: [],
          bySource: { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 },
          count: 0,
        },
      }),
      { filter: "all", languageTag: "pt-BR" },
    );

    expect(empty.isEmpty).toBe(true);
    expect(empty.bars).toEqual([]);
    expect(empty.axis).toEqual([]);
  });

  it("SHOULD roll the horizon over the year AND label the range", () => {
    const rolled = new UpcomingUIModel(
      new InboxUpcomingDTO({ ...dto, from: "2027-01", to: "2027-12" }),
      { filter: "all", languageTag: "en-US" },
    );

    expect(rolled.rangeFrom).toBe("Jan/2027");
    expect(rolled.rangeTo).toBe("Dec/2027");
    expect(model().fxMissingCount).toBe(1);
  });
});
