import { fireEvent, render, screen } from "@tests";

import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";

import { bookingFixture } from "../../../mocks/fixtures";
import BookingCard from "./";

function setup(booking = bookingFixture(), onCopy?: () => void) {
  const onPress = jest.fn();

  render(
    <BookingCard
      booking={booking}
      copyTestID="copy"
      languageTag="en-US"
      onCopy={onCopy}
      onPress={onPress}
      testID="card"
    />,
  );

  return onPress;
}

describe("BookingCard (spec 151 FR 21)", () => {
  it("SHOULD show what is left AND copy the code", () => {
    const onCopy = jest.fn();
    const onPress = setup(bookingFixture(), onCopy);

    expect(screen.getByText(/travel\.booking\.left/)).toBeTruthy();
    fireEvent.press(screen.getByTestId("copy"));
    fireEvent.press(screen.getByTestId("card"));

    expect(onCopy).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalled();
  });

  it("SHOULD show Paid off, Paid more AND Pay at the property", () => {
    const base = bookingFixture();

    setup({ ...base, payments: { ...base.payments, leftToPay: 0 } });
    expect(screen.getByText("travel.booking.paidOff")).toBeTruthy();
  });

  it("SHOULD show the amount paid more than the total", () => {
    const base = bookingFixture();

    setup({ ...base, payments: { ...base.payments, leftToPay: -500 } });
    expect(screen.getByText(/travel\.booking\.paidMore/)).toBeTruthy();
  });

  it("SHOULD show Pay at the property WHEN nothing was paid", () => {
    const base = bookingFixture();

    setup({
      ...base,
      payAtProperty: true,
      payments: { ...base.payments, paid: 0 },
    });
    expect(screen.getByText("travel.booking.payAtProperty")).toBeTruthy();
  });

  it("SHOULD show the paid amount WHEN there is no total", () => {
    const base = bookingFixture();

    setup({
      ...base,
      payments: { approx: true, count: 1, paid: 500, scheduled: 0 },
      total: undefined,
    });
    expect(screen.getByText(/travel\.booking\.paid/)).toBeTruthy();
  });

  it("SHOULD say it is cancelled, outside the trip dates AND hide the code without one", () => {
    const base = bookingFixture();

    setup({
      ...base,
      confirmationCode: undefined,
      from: "GRU",
      kind: BookingKind.FLIGHT,
      outsideTrip: true,
      payments: { approx: false, count: 0, paid: 0, scheduled: 0 },
      status: BookingStatus.CANCELLED,
      to: "LIS",
    });

    expect(
      screen.getAllByText("travel.booking.status.CANCELLED").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("travel.bookings.outsideTrip")).toBeTruthy();
    expect(screen.queryByTestId("copy")).toBeNull();
  });

  it("SHOULD show nothing about money WHEN there is no payment AND no total", () => {
    const base = bookingFixture();

    setup({
      ...base,
      payments: { approx: false, count: 0, paid: 0, scheduled: 0 },
      total: undefined,
    });
    expect(screen.queryByText(/travel\.booking\.left/)).toBeNull();
  });

  it("SHOULD show the paperclip chip with the count (spec 152 FR 23) AND nothing without attachments", () => {
    setup({ ...bookingFixture(), attachmentCount: 3 });

    expect(screen.getByText("3")).toBeTruthy();

    screen.unmount();
    setup({ ...bookingFixture(), attachmentCount: undefined });
    expect(screen.queryByText("3")).toBeNull();
  });
});
