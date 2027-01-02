import { resolveNoticeTarget } from "./noticeRoute";

it("SHOULD open the stock item modal with the item and the owner", () => {
  expect(
    resolveNoticeTarget("/stock/items/item-1?lot=lot-1&ownerId=owner-1"),
  ).toEqual({
    params: { itemId: "item-1", ownerId: "owner-1" },
    pathname: "/stock/add_new_stock_item",
  });
  expect(resolveNoticeTarget("/stock/items/item-1")).toEqual({
    params: { itemId: "item-1" },
    pathname: "/stock/add_new_stock_item",
  });
});

it("SHOULD open the transaction modal over the transactions", () => {
  expect(resolveNoticeTarget("/finance/transactions/tx-1")).toEqual({
    params: { id: "tx-1" },
    pathname: "/financial/transaction/add_new_transaction",
  });
});

it("SHOULD open the invoice detail with the card and the month", () => {
  expect(resolveNoticeTarget("/credit-cards/card-1/invoices/2026-11")).toEqual({
    params: { cardId: "card-1", month: "2026-11" },
    pathname: "/financial/cards/invoice_detail",
  });
});

it("SHOULD send a projected occurrence to the transactions AND anything else to the center", () => {
  expect(
    resolveNoticeTarget("/finance/recurrences/rec-1/occurrences/4").pathname,
  ).toBe("/financial/transaction");
  expect(resolveNoticeTarget("/notifications").pathname).toBe("/notifications");
  expect(resolveNoticeTarget("").pathname).toBe("/notifications");
});

it("SHOULD open the Data sources section for a data source warning (spec 132)", () => {
  expect(resolveNoticeTarget("/investments/data-sources")).toEqual({
    pathname: "/investments/data-sources",
  });
});

it("SHOULD open the trip, its checklist or its bookings for a travel notice (spec 157)", () => {
  expect(resolveNoticeTarget("/travel/trip/t1")).toEqual({
    params: { id: "t1" },
    pathname: "/travel/trip/[id]",
  });
  expect(resolveNoticeTarget("/travel/trip/t1/checklist")).toEqual({
    params: { id: "t1" },
    pathname: "/travel/trip/[id]/checklist",
  });
  expect(resolveNoticeTarget("/travel/trip/t1/bookings?bookingId=b1")).toEqual({
    params: { bookingId: "b1", id: "t1" },
    pathname: "/travel/trip/[id]/bookings",
  });
  expect(resolveNoticeTarget("/travel/trip/t1?add=expense")).toEqual({
    params: { add: "expense", id: "t1" },
    pathname: "/travel/trip/[id]",
  });
});

it("SHOULD open Today on the date AND the request of a routine swap notice (spec 177)", () => {
  expect(
    resolveNoticeTarget("/routines/today?date=2026-12-25&request=abc"),
  ).toEqual({
    params: { date: "2026-12-25", request: "abc" },
    pathname: "/routines/today",
  });
  expect(resolveNoticeTarget("/routines/today")).toEqual({
    params: undefined,
    pathname: "/routines/today",
  });
});

it("SHOULD open Today on the date AND the task of a routine reminder (spec 180)", () => {
  expect(
    resolveNoticeTarget("/routines/today?date=2026-12-25&task=t-1"),
  ).toEqual({
    params: { date: "2026-12-25", task: "t-1" },
    pathname: "/routines/today",
  });
});

it("SHOULD open Today on the date, the task AND the conversation of a comment notice (spec 190)", () => {
  expect(
    resolveNoticeTarget("/routines/today?date=2026-12-25&task=t-1&comments=1"),
  ).toEqual({
    params: { comments: "1", date: "2026-12-25", task: "t-1" },
    pathname: "/routines/today",
  });
});

it("SHOULD open Overdue on the person of a turn alert (spec 180)", () => {
  expect(resolveNoticeTarget("/routines/overdue?person=u-2")).toEqual({
    params: { person: "u-2" },
    pathname: "/routines/overdue",
  });
  expect(resolveNoticeTarget("/routines/overdue")).toEqual({
    params: undefined,
    pathname: "/routines/overdue",
  });
});

it("SHOULD open Points on the family and the request, AND the ledger, of a points notice (spec 189)", () => {
  expect(
    resolveNoticeTarget("/routines/points?family=f-1&request=q-1"),
  ).toEqual({
    params: { family: "f-1", request: "q-1" },
    pathname: "/routines/points",
  });
  expect(resolveNoticeTarget("/routines/points")).toEqual({
    params: undefined,
    pathname: "/routines/points",
  });
  expect(resolveNoticeTarget("/routines/points/ledger?family=f-1")).toEqual({
    params: { family: "f-1" },
    pathname: "/routines/points/ledger",
  });
});
