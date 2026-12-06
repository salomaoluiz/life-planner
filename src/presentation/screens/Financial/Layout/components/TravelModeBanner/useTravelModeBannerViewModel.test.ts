import { router } from "expo-router";

import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTravelMode from "@screens/Travel/hooks/useTravelMode";

import useTravelModeBannerViewModel from "./useTravelModeBannerViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Travel/hooks/useTravelMode");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripDayUseCase: { execute: jest.fn() },
    setTravelModeUseCase: { execute: jest.fn(), uniqueName: "mode" },
  },
}));

const turnOff = new UseMutationFixture<unknown, unknown>();
const trips = [
  { id: "t1", name: "Portugal" },
  { id: "t2", name: "Serra" },
];

function setup(
  data: unknown = { defaultTripId: "t1", trips },
  day: unknown = undefined,
) {
  jest.mocked(useTravelMode).mockReturnValue({ data } as never);
  jest.mocked(useQuery).mockReturnValue({ data: day } as never);

  return renderHook(() => useTravelModeBannerViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  turnOff.reset();
  jest.mocked(useMutation).mockImplementation((() => turnOff.build()) as never);
});

describe("useTravelModeBannerViewModel (spec 145 FR 7)", () => {
  it("SHOULD be hidden without active trips AND show the first one with the count", () => {
    expect(
      setup({ defaultTripId: null, trips: [] }).result.current.visible,
    ).toBe(false);

    const { result } = setup();

    expect(result.current).toMatchObject({
      count: 2,
      name: "Portugal",
      visible: true,
    });
  });

  it("SHOULD open the first trip", () => {
    const { result } = setup();

    act(() => result.current.onOpenTrip());

    expect(router.push).toHaveBeenCalledWith("/travel/trip/t1");
  });

  it("SHOULD turn the mode off for every active trip AND refresh the travel data", async () => {
    const { rerender, result } = setup();

    act(() => result.current.onTurnOff());

    expect(turnOff.value.mutate).toHaveBeenCalled();

    const { fetch } = jest.mocked(useMutation).mock.calls[0][0];

    await fetch(undefined);

    expect(useCases.setTravelModeUseCase.execute).toHaveBeenCalledWith({
      enabled: false,
      id: "t1",
    });
    expect(useCases.setTravelModeUseCase.execute).toHaveBeenCalledWith({
      enabled: false,
      id: "t2",
    });

    turnOff.reset().withStatus("success");
    rerender({});

    expect(invalidateTravel).toHaveBeenCalled();
  });

  describe("today's allowance (spec 147 FR 20)", () => {
    const one = { defaultTripId: "t1", trips: [trips[0]] };
    function day(leftToday: number, state: string) {
      return {
        allowance: { amount: 62538, leftToday, spentToday: 0, usedBp: 0 },
        available: true,
        state,
      };
    }

    it("SHOULD show what is left, with the tone of the state, for exactly one active trip", () => {
      expect(setup(one, day(31998, "OK")).result.current.today).toEqual({
        amount: 31998,
        over: false,
        tone: "accent",
      });
      expect(setup(one, day(-15500, "OVER")).result.current.today).toEqual({
        amount: 15500,
        over: true,
        tone: "error",
      });
    });

    it("SHOULD ask the summary of the only trip AND only then", async () => {
      setup(one);

      const { enabled, fetch } = jest.mocked(useQuery).mock.calls[0][0];

      await fetch();

      expect(enabled).toBe(true);
      expect(useCases.getTripDayUseCase.execute).toHaveBeenCalledWith(
        expect.objectContaining({ id: "t1", summary: true }),
      );

      setup();

      expect(jest.mocked(useQuery).mock.calls[1][0].enabled).toBe(false);
    });

    it("SHOULD show nothing WHEN there is no allowance, the day is unavailable or two trips are on", () => {
      expect(
        setup(one, { allowance: null, available: true, state: "NO_DAILY" })
          .result.current.today,
      ).toBeUndefined();
      expect(
        setup(one, { available: false, reason: "AFTER_END" }).result.current
          .today,
      ).toBeUndefined();
      expect(
        setup(undefined, day(1, "OK")).result.current.today,
      ).toBeUndefined();
    });
  });
});
