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
});
