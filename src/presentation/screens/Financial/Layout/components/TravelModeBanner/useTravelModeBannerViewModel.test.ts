import { router } from "expo-router";

import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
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
    setTravelModeUseCase: { execute: jest.fn(), uniqueName: "mode" },
  },
}));

const turnOff = new UseMutationFixture<unknown, unknown>();
const trips = [
  { id: "t1", name: "Portugal" },
  { id: "t2", name: "Serra" },
];

function setup(data: unknown = { defaultTripId: "t1", trips }) {
  jest.mocked(useTravelMode).mockReturnValue({ data } as never);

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
});
