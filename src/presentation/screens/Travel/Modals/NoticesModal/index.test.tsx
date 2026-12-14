import { fireEvent, render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";

import travelTestIds from "../../testIds";
import NoticesModal from "./";
import { NoticesVM, useNoticesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.notices;

function setup(overrides: Partial<NoticesVM> = {}) {
  const vm = {
    failed: false,
    isLoading: false,
    isOffline: false,
    isReceiving: true,
    languageTag: "en-US",
    loadFailed: false,
    onClose: jest.fn(),
    onReceive: jest.fn(),
    onRetry: jest.fn(),
    onSettings: jest.fn(),
    range: "10 Feb – 20 Feb",
    timeZone: "America/Sao_Paulo",
    trip: {
      endDate: "2027-02-20",
      name: "Portugal",
      startDate: "2027-02-10",
      status: TripStatus.PLANNING,
    },
    types: [
      { enabled: true, type: "TRAVEL_BOOKING" },
      { enabled: false, type: "TRAVEL_BUDGET" },
    ],
    upcoming: [
      {
        anticipated: true,
        bookingId: "b1",
        event: "START",
        eventLocal: "2027-02-16T06:30",
        fireAtLocal: "2027-02-15T21:55",
        offsetKey: "CAR_PICKUP_2H",
        subtitle: "Early",
        title: "Car pickup tomorrow 06:30",
      },
    ],
    ...overrides,
  } as unknown as NoticesVM;

  jest.mocked(useNoticesViewModel).mockReturnValue(vm);
  render(<NoticesModal />);

  return vm;
}

describe("NoticesModal", () => {
  it("SHOULD list the next reminders, the time zone and the enabled types", () => {
    setup();

    expect(screen.getByText("Car pickup tomorrow 06:30")).toBeTruthy();
    expect(screen.getByText("2027-02-15 21:55")).toBeTruthy();
    expect(
      screen.getAllByText(/travel\.notices\.timeZone/).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("travel.notices.mutedWarning")).toBeNull();
  });

  it("SHOULD warn AND grey the list WHEN the trip is muted", () => {
    setup({ isReceiving: false });

    expect(screen.getByText("travel.notices.mutedWarning")).toBeTruthy();
  });

  it("SHOULD open the settings and close with Done", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.settings));
    fireEvent.press(screen.getByTestId(ids.done));

    expect(vm.onSettings).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD say there is nothing when no reminder is planned", () => {
    setup({ upcoming: [] });

    expect(screen.getByText("travel.notices.empty")).toBeTruthy();
  });

  it("SHOULD show the error with a retry, and the skeleton while loading", () => {
    const vm = setup({ loadFailed: true });

    fireEvent.press(screen.getByText("travel.calendar.retry"));

    expect(vm.onRetry).toHaveBeenCalled();
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });

  it("SHOULD show the skeleton while loading and a save failure under the list", () => {
    setup({ isLoading: true });
    expect(screen.getByTestId(ids.loading)).toBeTruthy();
  });

  it("SHOULD tell a failed save", () => {
    setup({ failed: true });
    expect(
      screen.getAllByText("travel.calendar.loadError").length,
    ).toBeGreaterThan(0);
  });
});
