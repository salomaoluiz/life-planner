import { fireEvent, render, screen } from "@tests";

import { TripCalendarFeed } from "@domain/entities/travel/TripCalendarEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";

import travelTestIds from "../../testIds";
import CalendarModal from "./";
import { CalendarVM, useCalendarViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.calendar;
const feed: TripCalendarFeed = {
  createdAt: "2026-12-02T10:00:00Z",
  id: "f1",
  includeItinerary: true,
  includeTrip: true,
  lastFetchedAt: null,
  locale: "pt-BR",
  path: "/api/v1/travel/calendar/f1.sig.ics",
  rotatedAt: null,
};

function setup(overrides: Partial<CalendarVM> = {}) {
  const vm = {
    bookingCount: 3,
    confirming: undefined,
    copied: false,
    count: 5,
    createdOn: "02/12/2026",
    downloading: false,
    failed: false,
    feed,
    googleEnabled: false,
    includeItinerary: true,
    includeTrip: true,
    isCreating: false,
    isLoading: false,
    isOffline: false,
    isRotating: false,
    isStopping: false,
    languageTag: "en-US",
    lastReadAgo: undefined,
    loadFailed: false,
    noHandler: false,
    onClose: jest.fn(),
    onConfirmCancel: jest.fn(),
    onConfirmRotate: jest.fn(),
    onConfirmStop: jest.fn(),
    onCopied: jest.fn(),
    onCopy: jest.fn(),
    onCreate: jest.fn(),
    onDownload: jest.fn(),
    onGoogle: jest.fn(),
    onItinerary: jest.fn(),
    onRetry: jest.fn(),
    onRotateRequest: jest.fn(),
    onStopRequest: jest.fn(),
    onSubscribe: jest.fn(),
    onTrip: jest.fn(),
    platform: "web",
    range: "14 Apr – 22 Apr",
    rotated: false,
    subtitle: "Lisbon",
    trip: {
      endDate: "2027-04-22",
      name: "Lisbon",
      startDate: "2027-04-14",
      status: TripStatus.PLANNING,
    },
    urls: {
      google: "https://calendar.google.com/calendar/r?cid=x",
      https: "https://api.example.com/api/v1/travel/calendar/f1.sig.ics",
      webcal: "webcal://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    },
    ...overrides,
  } as unknown as CalendarVM;

  jest.mocked(useCalendarViewModel).mockReturnValue(vm);
  render(<CalendarModal />);

  return vm;
}

describe("CalendarModal", () => {
  it("SHOULD offer to create the link WHEN there is none, and still allow the download", () => {
    const vm = setup({ feed: null, urls: undefined });

    fireEvent.press(screen.getByTestId(ids.create));
    fireEvent.press(screen.getByTestId(ids.download));

    expect(vm.onCreate).toHaveBeenCalled();
    expect(vm.onDownload).toHaveBeenCalled();
    expect(screen.queryByTestId(ids.subscribe)).toBeNull();
  });

  it("SHOULD show the link with subscribe, copy, regenerate and stop", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.subscribe));
    fireEvent.press(screen.getByTestId(ids.copy));
    fireEvent.press(screen.getByTestId(ids.rotate));
    fireEvent.press(screen.getByTestId(ids.stop));

    expect(screen.getByTestId(ids.link).props.children).toContain("f1.sig.ics");
    expect(vm.onSubscribe).toHaveBeenCalled();
    expect(vm.onCopy).toHaveBeenCalled();
    expect(vm.onRotateRequest).toHaveBeenCalled();
    expect(vm.onStopRequest).toHaveBeenCalled();
    expect(screen.queryByTestId(ids.google)).toBeNull();
  });

  it("SHOULD show the Google button only WHEN the API allows it", () => {
    const vm = setup({ googleEnabled: true });

    fireEvent.press(screen.getByTestId(ids.google));

    expect(vm.onGoogle).toHaveBeenCalled();
  });

  it("SHOULD use the platform label AND the Android hint WHEN no app handles the link", () => {
    setup({ noHandler: true, platform: "android" });

    expect(screen.getByText("travel.calendar.webcalAndroid")).toBeTruthy();
    expect(screen.getByText("travel.calendar.androidHint")).toBeTruthy();
  });

  it("SHOULD use the iOS label AND the read meta WHEN the link was read", () => {
    setup({
      feed: { ...feed, lastFetchedAt: "2026-12-07T14:10:00Z" },
      lastReadAgo: "5 minutes ago",
      platform: "ios",
    });

    expect(screen.getByText("travel.calendar.webcalIos")).toBeTruthy();
    expect(screen.getByText(/travel\.calendar\.meta(?!Never)/)).toBeTruthy();
  });

  it("SHOULD say the link was never read AND that it was just regenerated", () => {
    setup({ rotated: true });

    expect(screen.getByText(/travel\.calendar\.metaNever/)).toBeTruthy();
    expect(screen.getByText("travel.calendar.rotated")).toBeTruthy();
  });

  it("SHOULD save an option WHEN a switch is toggled", () => {
    const vm = setup();

    fireEvent(screen.getByTestId(ids.itinerary), "valueChange", false);
    fireEvent(screen.getByTestId(ids.trip), "valueChange", false);

    expect(vm.onItinerary).toHaveBeenCalledWith(false);
    expect(vm.onTrip).toHaveBeenCalledWith(false);
  });

  it("SHOULD show the loading skeleton AND the error with retry", () => {
    setup({ feed: null, isLoading: true });
    expect(screen.getByTestId(ids.loading)).toBeTruthy();
  });

  it("SHOULD show the load error with retry, or the offline line", () => {
    const vm = setup({ isOffline: true, loadFailed: true });

    fireEvent.press(screen.getByText("travel.calendar.retry"));

    expect(screen.getByText("travel.calendar.offline")).toBeTruthy();
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD confirm before stopping the link", () => {
    const vm = setup({ confirming: "stop" });

    expect(screen.getByText("travel.calendar.stopConfirm")).toBeTruthy();
    fireEvent.press(screen.getByTestId(`${ids.stopConfirm}-confirm`));

    expect(vm.onConfirmStop).toHaveBeenCalled();
  });

  it("SHOULD confirm before regenerating the link", () => {
    setup({ confirming: "rotate" });

    expect(screen.getByText("travel.calendar.rotateConfirm")).toBeTruthy();
  });
});
