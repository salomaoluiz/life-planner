import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";

import { originKey, originOfItem, upcomingOnlyOrigins } from "./inboxOrigins";

function item(overrides: Partial<InboxItemDTO>) {
  return {
    id: "item-1",
    ownerId: "owner-1",
    source: "API",
    ...overrides,
  } as InboxItemDTO;
}

function origin(
  overrides: Partial<UpcomingInboxOriginEntity>,
): UpcomingInboxOriginEntity {
  return {
    amount: 100,
    color: null,
    count: 2,
    current: { inboxItemId: null, month: "2026-12", state: "NONE" },
    estimated: false,
    firstMonth: "2027-01",
    icon: null,
    lastMonth: "2027-02",
    name: "Apartment",
    next: { amount: 50, date: "2027-01-10T00:00:00.000Z", key: "k" },
    originId: "fin-1",
    ownerId: "owner-1",
    source: "FINANCING",
    ...overrides,
  };
}

describe("originOfItem", () => {
  it("SHOULD resolve the financing, the goal AND the owner of a reinvestment", () => {
    expect(
      originOfItem(item({ financingId: "fin-1", source: "FINANCING" })),
    ).toEqual({ originId: "fin-1", source: "FINANCING" });
    expect(originOfItem(item({ goalId: "goal-1", source: "GOAL" }))).toEqual({
      originId: "goal-1",
      source: "GOAL",
    });
    expect(originOfItem(item({ source: "REINVESTMENT" }))).toEqual({
      originId: "owner-1",
      source: "REINVESTMENT",
    });
  });

  it("SHOULD fall back to the item id WHEN a financing or goal item has no link", () => {
    expect(originOfItem(item({ source: "FINANCING" }))).toEqual({
      originId: "item-1",
      source: "FINANCING",
    });
    expect(originOfItem(item({ source: "GOAL" }))).toEqual({
      originId: "item-1",
      source: "GOAL",
    });
  });

  it("SHOULD give an automation item no origin", () => {
    expect(originOfItem(item({ source: "API" }))).toBeNull();
  });
});

describe("upcomingOnlyOrigins", () => {
  it("SHOULD keep the origins with upcoming items AND no open item, by next date", () => {
    const origins = [
      origin({
        next: { amount: 1, date: "2027-02-01", key: "b" },
        originId: "late",
      }),
      origin({ originId: "open" }),
      origin({ count: 0, next: null, originId: "empty" }),
      origin({
        next: { amount: 1, date: "2027-01-01", key: "a" },
        originId: "early",
      }),
    ];
    const open = [item({ financingId: "open", source: "FINANCING" })];

    expect(
      upcomingOnlyOrigins(origins, open).map((entry) => entry.originId),
    ).toEqual(["early", "late"]);
  });

  it("SHOULD sort an origin without a next date first", () => {
    const origins = [
      origin({ originId: "dated" }),
      origin({ next: { amount: 1, date: "", key: "x" }, originId: "blank" }),
    ];

    expect(
      upcomingOnlyOrigins(origins, []).map((entry) => entry.originId),
    ).toEqual(["blank", "dated"]);
  });

  it("SHOULD build the key from the source AND the origin id", () => {
    expect(originKey("GOAL", "goal-1")).toBe("GOAL:goal-1");
  });
});
