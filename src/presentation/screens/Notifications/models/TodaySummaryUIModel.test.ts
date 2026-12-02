import { NotificationEntity } from "@domain/entities/notification/NotificationEntity";

import { toTodaySummary } from "./TodaySummaryUIModel";

const labels = { dueToday: "vence hoje" };
const TODAY = "2026-11-30";

function notice(
  overrides: Partial<NotificationEntity> = {},
): NotificationEntity {
  const base: Omit<NotificationEntity, "itemCount"> & { itemCount?: number } = {
    createdAt: "2026-11-30T11:00:00.000Z",
    id: "n-1",
    items: [
      {
        dueDate: "2026-11-30",
        route: "/r",
        snapshot: { description: "Iogurte natural" },
        state: "DUE_TODAY",
        type: "STOCK_EXPIRING",
      },
      {
        dueDate: "2026-11-30",
        route: "/r",
        snapshot: {
          currency: "BRL",
          description: "Conta de luz",
          valueCents: 21430,
        },
        state: "DUE_TODAY",
        type: "FINANCE_BILL_DUE",
      },
      {
        dueDate: "2026-12-02",
        route: "/r",
        snapshot: { description: "Leite integral" },
        state: "UPCOMING",
        type: "STOCK_OPENED_EXPIRING",
      },
    ],
    kind: "SUMMARY",
    localDate: TODAY,
    readAt: null,
    title: "Hoje: 2 itens vencem",
    ...overrides,
  };

  return { ...base, itemCount: base.itemCount ?? base.items.length };
}
function summary(
  notices: NotificationEntity[],
  dismissedId: null | string = null,
) {
  return toTodaySummary(notices, TODAY, "pt-BR", labels, dismissedId);
}

it("SHOULD show today's unread summary with two lines AND the count of the others", () => {
  const result = summary([notice()]);

  expect(result).toMatchObject({
    id: "n-1",
    more: 1,
    title: "Hoje: 2 itens vencem",
  });
  expect(result?.time).toMatch(/^\d{2}:\d{2}$/);
  expect(result?.lines).toEqual([
    {
      key: "n-1-0",
      label: "Iogurte natural",
      state: "DUE_TODAY",
      value: "vence hoje",
    },
    {
      key: "n-1-1",
      label: "Conta de luz",
      state: "DUE_TODAY",
      value: expect.stringMatching(/214,30.*vence hoje/),
    },
  ]);
});

it("SHOULD show the relative day of an item that is not due today AND no extra count for a short notice", () => {
  const result = summary([notice({ items: [notice().items[2]] })]);

  expect(result?.more).toBe(0);
  expect(result?.lines[0].value).toMatch(/amanhã/);
});

it("SHOULD count the lines hidden by the API cap in `more` (itemCount, not items)", () => {
  const result = summary([notice({ itemCount: 698 })]);

  expect(result?.more).toBe(698 - result!.lines.length);
});

it("SHOULD show nothing WHEN there is no summary, it is read, urgent, from another day or dismissed", () => {
  expect(summary([])).toBeUndefined();
  expect(
    summary([notice({ readAt: "2026-11-30T12:00:00.000Z" })]),
  ).toBeUndefined();
  expect(summary([notice({ kind: "URGENT" })])).toBeUndefined();
  expect(summary([notice({ localDate: "2026-11-29" })])).toBeUndefined();
  expect(summary([notice()], "n-1")).toBeUndefined();
});

it("SHOULD pick today's summary among other notices AND show a new summary after a dismissed one", () => {
  const result = summary(
    [notice({ id: "urgent", kind: "URGENT" }), notice({ id: "n-2" }), notice()],
    "n-2",
  );

  expect(result?.id).toBe("n-1");
});
