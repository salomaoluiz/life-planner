import { fireEvent, render, screen } from "@tests";

import TravelModeBanner from "./";
import travelModeBannerTestIds from "./testIds";
import useTravelModeBannerViewModel from "./useTravelModeBannerViewModel";

jest.mock("./useTravelModeBannerViewModel");

function setup(overrides = {}) {
  const vm = {
    count: 1,
    isTurningOff: false,
    name: "Portugal",
    onOpenTrip: jest.fn(),
    onTurnOff: jest.fn(),
    today: undefined as
      | undefined
      | { amount: number; over: boolean; tone: "accent" | "error" | "warning" },
    visible: true,
    ...overrides,
  };

  jest.mocked(useTravelModeBannerViewModel).mockReturnValue(vm);
  render(<TravelModeBanner />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TravelModeBanner (spec 145 FR 7)", () => {
  it("SHOULD draw nothing WHEN no travel mode is on", () => {
    setup({ visible: false });

    expect(screen.queryByTestId(travelModeBannerTestIds.banner)).toBeNull();
  });

  it("SHOULD say the trip AND open it or turn the mode off", () => {
    const vm = setup();

    expect(screen.getByText(/financial\.travelBanner\.one/)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(travelModeBannerTestIds.openTrip));
    fireEvent.press(screen.getByTestId(travelModeBannerTestIds.turnOff));

    expect(vm.onOpenTrip).toHaveBeenCalled();
    expect(vm.onTurnOff).toHaveBeenCalled();
  });

  it("SHOULD count the trips WHEN two are active", () => {
    setup({ count: 2 });

    expect(screen.getByText(/financial\.travelBanner\.many/)).toBeOnTheScreen();
  });

  it("SHOULD end with what is left today, or what is over, WHEN there is an allowance (spec 147)", () => {
    setup({ today: { amount: 32000, over: false, tone: "accent" } });

    expect(screen.getByTestId(travelModeBannerTestIds.today)).toBeOnTheScreen();
    expect(
      screen.getByText(/financial\.travelBanner\.today/),
    ).toBeOnTheScreen();
  });

  it("SHOULD say it is over in the over state AND show nothing without an allowance", () => {
    setup({ today: { amount: 15500, over: true, tone: "error" } });

    expect(
      screen.getByText(/financial\.travelBanner\.todayOver/),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the banner as before WHEN there is no allowance", () => {
    setup();

    expect(screen.queryByTestId(travelModeBannerTestIds.today)).toBeNull();
  });
});
