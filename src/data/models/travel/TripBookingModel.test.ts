import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";

import TripBookingModel from "./TripBookingModel";

const booking = {
  confirmationCode: "HB-1",
  end: { date: "2027-04-16", time: "11:00" },
  id: "b1",
  itineraryDays: [2, 5],
  kind: "LODGING",
  outsideTrip: false,
  payAtProperty: true,
  payments: { approx: true, count: 1, leftToPay: 100, paid: 50, scheduled: 10 },
  start: { date: "2027-04-13" },
  status: "TO_BOOK",
  title: "Hotel",
  total: { amount: 150, currency: "EUR" },
  travelers: { all: false, ids: ["tr-1"] },
};

describe("TripBookingModel", () => {
  it("SHOULD read a booking with its optional fields", () => {
    expect(TripBookingModel.toBooking(booking)).toMatchObject({
      confirmationCode: "HB-1",
      end: { date: "2027-04-16", time: "11:00" },
      kind: BookingKind.LODGING,
      payAtProperty: true,
      payments: { approx: true, leftToPay: 100, paid: 50, scheduled: 10 },
      start: { date: "2027-04-13", time: undefined },
      status: BookingStatus.TO_BOOK,
      total: { amount: 150, currency: "EUR" },
      travelers: { all: false, ids: ["tr-1"] },
    });
  });

  it("SHOULD default what the API omits", () => {
    const bare = TripBookingModel.toBooking({
      id: "b2",
      kind: "FLIGHT",
      start: { date: "2027-04-12" },
      status: "CONFIRMED",
      title: "Flight",
    });

    expect(bare).toMatchObject({
      end: undefined,
      itineraryDays: [],
      outsideTrip: false,
      payments: { count: 0, leftToPay: undefined, paid: 0 },
      total: undefined,
      travelers: { all: true },
    });
  });

  it("SHOULD read the page, the detail, the write AND the candidates", () => {
    const page = TripBookingModel.toPage({
      canWrite: false,
      items: [booking],
      preview: [booking],
      totals: { count: 2, leftToPayBrl: 3, paidBrl: 2, toBook: 1, totalBrl: 5 },
    });

    expect(page.canWrite).toBe(false);
    expect(page.totals).toMatchObject({ count: 2, toBook: 1, totalBrl: 5 });
    expect(TripBookingModel.toPage({}).totals.count).toBe(0);
    expect(TripBookingModel.toWrite({ item: booking }).id).toBe("b1");

    const detail = TripBookingModel.toDetail({
      item: booking,
      payments: [
        {
          approx: true,
          canUnlink: true,
          currency: "BRL",
          date: "2027-04-02",
          description: "Deposit",
          groupId: "g1",
          groupType: "SINGLE",
          installmentCount: 3,
          payerName: "Ana",
          projected: true,
          readOnly: true,
          state: "SCHEDULED",
          value: 100,
          valueInBooking: 90,
        },
      ],
    });

    expect(detail.payments[0]).toMatchObject({
      installmentCount: 3,
      payerName: "Ana",
      state: "SCHEDULED",
      valueInBooking: 90,
    });

    const candidates = TripBookingModel.toCandidates({
      items: [
        {
          currency: "BRL",
          date: "2027-04-02",
          description: "Taxi",
          groupId: "g2",
          groupType: "SINGLE",
          inTrip: true,
          sourceName: "Main",
          value: 5,
        },
      ],
      nextCursor: "c",
    });

    expect(candidates.items[0]).toMatchObject({
      inTrip: true,
      sourceName: "Main",
    });
    expect(candidates.nextCursor).toBe("c");
  });
});
