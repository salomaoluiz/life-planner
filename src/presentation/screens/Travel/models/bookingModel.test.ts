import {
  BookingEvent,
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";

import { bookingFixture } from "../mocks/fixtures";
import {
  areDatesValid,
  bookingEvents,
  eventLabelOf,
  groupByDate,
  isOutsideTrip,
  itineraryEvents,
  kindFields,
  normalizeTime,
  paymentLine,
  returnLeg,
  suggestTitle,
} from "./bookingModel";

describe("bookingModel", () => {
  it("SHOULD give check-in and check-out for a lodging, nothing for insurance", () => {
    expect(bookingEvents(bookingFixture()).map((event) => event.label)).toEqual(
      ["CHECK_IN", "CHECK_OUT"],
    );
    expect(
      bookingEvents(bookingFixture({ kind: BookingKind.INSURANCE })),
    ).toEqual([]);
  });

  it("SHOULD give the arrival of a flight only when it lands another day", () => {
    const flight = bookingFixture({
      end: { date: "2027-04-13", time: "20:00" },
      kind: BookingKind.FLIGHT,
    });

    expect(bookingEvents(flight)).toHaveLength(1);
    expect(
      bookingEvents({ ...flight, end: { date: "2027-04-14" } }),
    ).toHaveLength(2);
  });

  it("SHOULD keep only the events inside the trip and none when cancelled", () => {
    const booking = bookingFixture();

    expect(itineraryEvents(booking, "2027-04-15", "2027-04-26")).toHaveLength(
      1,
    );
    expect(
      itineraryEvents(
        { ...booking, status: BookingStatus.CANCELLED },
        "2027-04-12",
        "2027-04-26",
      ),
    ).toEqual([]);
    expect(isOutsideTrip(booking, "2027-05-01", "2027-05-10")).toBe(true);
    expect(isOutsideTrip(booking, "2027-04-12", "2027-04-26")).toBe(false);
  });

  it("SHOULD describe the fields of each type", () => {
    expect(kindFields(BookingKind.FLIGHT)).toMatchObject({
      hasFlightNumber: true,
      hasPlaces: true,
      startLabelKey: "FLIGHT",
    });
    expect(kindFields(BookingKind.ACTIVITY)).toMatchObject({
      hasEnd: false,
      startLabelKey: "ACTIVITY",
    });
    expect(kindFields(BookingKind.INSURANCE)).toMatchObject({
      endRequired: true,
      hasTimes: false,
    });
    expect(kindFields(BookingKind.OTHER).supplierKey).toBe("default");
  });

  it("SHOULD validate the end after the start", () => {
    const start = { date: "2027-04-13", time: "15:00" };

    expect(areDatesValid(BookingKind.LODGING, start)).toBe(false);
    expect(areDatesValid(BookingKind.FLIGHT, start)).toBe(true);
    expect(
      areDatesValid(BookingKind.LODGING, start, { date: "2027-04-16" }),
    ).toBe(true);
    expect(
      areDatesValid(BookingKind.FLIGHT, start, { date: "2027-04-12" }),
    ).toBe(false);
    expect(
      areDatesValid(BookingKind.FLIGHT, start, {
        date: "2027-04-13",
        time: "14:00",
      }),
    ).toBe(false);
  });

  it("SHOULD suggest titles AND prefill the return leg", () => {
    expect(
      suggestTitle({
        flightNumber: "TP 88",
        from: "GRU",
        kind: BookingKind.FLIGHT,
        to: "LIS",
      }),
    ).toBe("GRU → LIS · TP 88");
    expect(suggestTitle({ kind: BookingKind.LODGING, supplier: "Hotel" })).toBe(
      "Hotel",
    );
    expect(
      returnLeg(
        bookingFixture({ from: "GRU", kind: BookingKind.FLIGHT, to: "LIS" }),
        "2027-04-26",
      ),
    ).toMatchObject({ from: "LIS", startDate: "2027-04-26", to: "GRU" });
  });

  it("SHOULD pick the payment line of a card", () => {
    const base = bookingFixture();

    expect(paymentLine(base)).toEqual({ amount: 114000, kind: "left" });
    expect(
      paymentLine({
        ...base,
        payments: { ...base.payments, leftToPay: 0 },
      }),
    ).toEqual({ kind: "paidOff" });
    expect(
      paymentLine({
        ...base,
        payments: { ...base.payments, leftToPay: -500 },
      }),
    ).toEqual({ amount: 500, kind: "paidMore" });
    expect(
      paymentLine({
        ...base,
        payAtProperty: true,
        payments: { ...base.payments, paid: 0 },
      }),
    ).toEqual({ kind: "payAtProperty" });
    expect(
      paymentLine({
        ...base,
        payments: { approx: false, count: 0, paid: 0, scheduled: 0 },
        status: BookingStatus.CANCELLED,
      }),
    ).toEqual({ kind: "cancelled" });
    expect(
      paymentLine({
        ...base,
        payments: { approx: false, count: 0, paid: 0, scheduled: 0 },
      }),
    ).toEqual({ kind: "none" });
  });

  it("SHOULD group by date, numbering only the days inside the trip", () => {
    const groups = groupByDate(
      [
        bookingFixture({ id: "a", start: { date: "2027-04-11" } }),
        bookingFixture({ id: "b", start: { date: "2027-04-13" } }),
        bookingFixture({ id: "c", start: { date: "2027-04-13" } }),
      ],
      "2027-04-12",
      "2027-04-26",
    );

    expect(groups.map((group) => [group.date, group.number])).toEqual([
      ["2027-04-11", undefined],
      ["2027-04-13", 2],
    ]);
    expect(groups[1].items.map((item) => item.booking.id)).toEqual(["b", "c"]);
  });

  it("SHOULD name the event of a booking item", () => {
    expect(eventLabelOf(BookingKind.LODGING, BookingEvent.END)).toBe(
      "CHECK_OUT",
    );
    expect(eventLabelOf(BookingKind.FLIGHT, BookingEvent.START)).toBe(
      "DEPARTURE",
    );
    expect(eventLabelOf(BookingKind.ACTIVITY, BookingEvent.START)).toBe(
      "START",
    );
  });

  it("SHOULD cover the remaining kinds AND the cancelled paid line", () => {
    expect(
      bookingEvents(
        bookingFixture({
          end: { date: "2027-04-17" },
          kind: BookingKind.CAR_RENTAL,
        }),
      ).map((event) => event.label),
    ).toEqual(["PICK_UP", "RETURN"]);
    expect(
      bookingEvents(
        bookingFixture({
          end: { date: "2027-04-17" },
          kind: BookingKind.OTHER,
        }),
      ).map((event) => event.label),
    ).toEqual(["START", "END"]);
    expect(
      bookingEvents(
        bookingFixture({ end: undefined, kind: BookingKind.TRANSPORT }),
      ),
    ).toHaveLength(1);
    expect(eventLabelOf(BookingKind.CAR_RENTAL, BookingEvent.START)).toBe(
      "PICK_UP",
    );
    expect(eventLabelOf(BookingKind.CAR_RENTAL, BookingEvent.END)).toBe(
      "RETURN",
    );
    expect(eventLabelOf(BookingKind.OTHER, BookingEvent.END)).toBe("END");
    expect(eventLabelOf(BookingKind.TRANSPORT, BookingEvent.END)).toBe(
      "ARRIVAL",
    );
    expect(
      paymentLine(
        bookingFixture({
          payments: { approx: false, count: 1, paid: 10, scheduled: 0 },
          status: BookingStatus.CANCELLED,
        }),
      ),
    ).toEqual({ amount: 10, kind: "paid" });
    expect(
      paymentLine(
        bookingFixture({
          payments: { approx: false, count: 1, paid: 10, scheduled: 0 },
          total: undefined,
        }),
      ),
    ).toEqual({ amount: 10, kind: "paid" });
    expect(
      areDatesValid(
        BookingKind.FLIGHT,
        { date: "2027-04-13" },
        { date: "2027-04-13" },
      ),
    ).toBe(true);
    expect(
      suggestTitle({ from: "A", kind: BookingKind.TRANSPORT, to: "B" }),
    ).toBe("A → B");
    expect(suggestTitle({ kind: BookingKind.OTHER })).toBe("");
    expect(normalizeTime("9")).toBe("9");
    expect(normalizeTime("09:")).toBe("09:");
    expect(normalizeTime("0930")).toBe("09:30");
  });
});
