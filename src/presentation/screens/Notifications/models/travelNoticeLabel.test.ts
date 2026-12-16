import { travelItemLabel } from "./travelNoticeLabel";

function label(
  type: Parameters<typeof travelItemLabel>[0]["type"],
  snapshot: Record<string, unknown>,
) {
  return travelItemLabel(
    { snapshot: { description: "Hotel", ...snapshot }, type },
    t,
  );
}
function t(key: string, params?: Record<string, unknown>) {
  return `${key}${params ? JSON.stringify(params) : ""}`;
}

describe("travelItemLabel (spec 157)", () => {
  it("SHOULD read the status lines from the trip name", () => {
    expect(
      label("TRAVEL_STATUS", { event: "START", tripName: "Lisbon" }),
    ).toContain('statusStart{"trip":"Lisbon"}');
    expect(
      label("TRAVEL_STATUS", { event: "END", tripName: "Lisbon" }),
    ).toContain("statusEnd");
  });

  it("SHOULD read the rate alert with the trip, the rate and what is left (spec 162)", () => {
    expect(
      label("TRAVEL_FX_ALERT", {
        currency: "USD",
        left: "USD 600",
        rate: "5.480000",
        tripName: "Nova York",
      }),
    ).toBe(
      'notifications.travel.fxAlert{"currency":"USD","left":"USD 600","rate":"R$ 5.48","trip":"Nova York"}',
    );
  });

  it("SHOULD read the invoice notices of a trip, closed and due (spec 163)", () => {
    expect(
      label("TRAVEL_CLOSING", {
        cardName: "Visa",
        count: 5,
        offsetKey: "CLOSED",
        tripName: "Lisbon",
      }),
    ).toBe(
      'notifications.travel.closingClosed{"card":"Visa","count":5,"day":"","trip":"Lisbon"}',
    );
    expect(
      label("TRAVEL_CLOSING", {
        cardName: "Visa",
        count: 2,
        dueDay: "12",
        offsetKey: "DUE",
        tripName: "Lisbon",
      }),
    ).toContain("closingDue");
  });

  it("SHOULD read the urgent travel lines", () => {
    expect(label("TRAVEL_DAY_EXPENSES", { tripName: "Lisbon" })).toContain(
      "dayExpenses",
    );
    expect(
      label("TRAVEL_BUDGET", { offsetKey: "OVER", tripName: "L" }),
    ).toContain("budgetOver");
    expect(
      label("TRAVEL_BUDGET", { offsetKey: "WARNING", tripName: "L" }),
    ).toContain("budgetWarning");
    expect(label("TRAVEL_BUDGET", { tripName: "L" })).toContain("budgetDay");
  });

  it("SHOULD read the preparation lines with the late items and the rest", () => {
    expect(label("TRAVEL_PREPARATION", { offsetKey: "TO_BOOK" })).toContain(
      "toBook",
    );
    expect(label("TRAVEL_PREPARATION", { offsetKey: "LEFT_TO_PAY" })).toContain(
      "leftToPay",
    );
    expect(
      label("TRAVEL_PREPARATION", {
        labels: ["Bank", "eSIM"],
        labelsLate: [1],
        more: 2,
        offsetKey: "CHECKLIST",
      }),
    ).toContain('"items":"Bank, eSIM (notifications.travel.late) +2"');
  });

  it("SHOULD read a booking line with the event name and the time", () => {
    const line = label("TRAVEL_BOOKING", {
      bookingKind: "LODGING",
      event: "END",
      eventLocal: "2027-02-10T11:00",
      labels: ["Hotel X"],
    });

    expect(line).toContain("event.CHECK_OUT");
    expect(line).toContain('"time":" 11:00"');
    expect(label("TRAVEL_BOOKING", { bookingKind: "ACTIVITY" })).toContain(
      '"event":"Hotel"',
    );
  });
});
