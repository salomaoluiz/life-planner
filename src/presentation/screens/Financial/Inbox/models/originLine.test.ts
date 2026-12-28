import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";

import originLine from "./originLine";

function origin(
  overrides: Partial<UpcomingInboxOriginEntity> = {},
): UpcomingInboxOriginEntity {
  return {
    amount: 4800000,
    color: null,
    count: 12,
    current: { inboxItemId: "item-1", month: "2026-12", state: "OPEN" },
    estimated: false,
    firstMonth: "2027-01",
    icon: null,
    lastMonth: "2027-12",
    name: "Apartment",
    next: { amount: 400000, date: "2027-01-10T03:00:00.000Z", key: "k-1" },
    originId: "fin-1",
    ownerId: "owner-1",
    source: "FINANCING",
    ...overrides,
  };
}

describe("originLine", () => {
  it("SHOULD have no start month WHEN the origin has no first or last month", () => {
    const line = originLine(
      origin({
        current: { inboxItemId: null, month: "2026-12", state: "OPEN" },
        firstMonth: null,
        lastMonth: null,
      }),
      "en-US",
    );

    expect(line.from).toBeNull();
    expect(line.to).toBeNull();
  });

  it("SHOULD count every upcoming item as +N while the month item is open", () => {
    const line = originLine(origin(), "en-US");

    expect(line.count).toBe(12);
    expect(line.amount).toBe(4800000);
    expect(line.dots).toBe(12);
    expect(line.from).toBe("Jan/2027");
    expect(line.to).toBe("Dec/2027");
    expect(line.next).toBeNull();
    expect(line.status).toBeNull();
  });

  it("SHOULD show the next item on its own AND count the rest once the month item is recorded", () => {
    const line = originLine(
      origin({
        current: { inboxItemId: "item-1", month: "2026-12", state: "RECORDED" },
      }),
      "en-US",
    );

    expect(line.count).toBe(11);
    expect(line.amount).toBe(4400000);
    expect(line.from).toBe("Feb/2027");
    expect(line.next).toEqual({
      amount: 400000,
      dateText: expect.any(String),
      monthText: "January",
    });
    expect(line.status).toEqual({
      key: "financial.inbox.upcoming.monthDone.financing",
      month: "December",
    });
  });

  it("SHOULD capitalize the month of a recorded goal", () => {
    const line = originLine(
      origin({
        current: { inboxItemId: null, month: "2026-12", state: "RECORDED" },
        source: "GOAL",
      }),
      "pt-BR",
    );

    expect(line.status).toEqual({
      key: "financial.inbox.upcoming.monthDone.goal",
      month: "Dezembro",
    });
  });

  it("SHOULD show no status for a reinvestment AND flag it as estimated", () => {
    const line = originLine(
      origin({
        current: { inboxItemId: null, month: "2026-12", state: "RECORDED" },
        estimated: true,
        source: "REINVESTMENT",
      }),
      "pt-BR",
    );

    expect(line.status).toBeNull();
    expect(line.estimated).toBe(true);
  });

  it("SHOULD have no range when only the next item is left", () => {
    const line = originLine(
      origin({
        amount: 400000,
        count: 1,
        current: { inboxItemId: null, month: "2026-12", state: "NONE" },
        lastMonth: "2027-01",
      }),
      "en-US",
    );

    expect(line.count).toBe(0);
    expect(line.from).toBeNull();
    expect(line.dots).toBe(0);
  });

  it("SHOULD roll the first month of the range over the year", () => {
    const line = originLine(
      origin({
        current: { inboxItemId: null, month: "2026-11", state: "NONE" },
        firstMonth: "2026-12",
        lastMonth: "2027-11",
      }),
      "en-US",
    );

    expect(line.from).toBe("Jan/2027");
  });
});
