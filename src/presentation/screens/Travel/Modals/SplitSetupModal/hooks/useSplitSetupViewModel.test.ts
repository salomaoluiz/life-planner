import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { splitFixture, tripFixture } from "../../../mocks/fixtures";
import useSplitSetupViewModel from "./useSplitSetupViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripSplitUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    setSplitGroupsUseCase: { execute: jest.fn() },
    setSplitSettingsUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const split = new UseQueryFixture<unknown>();
const guests = tripFixture({
  travelers: [
    ...tripFixture().travelers,
    { formerMember: false, id: "tr-3", kind: "GUEST" as never, name: "Bia" },
  ],
});

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "trip-1" });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("split")
        ? split.build()
        : trip.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);

  return renderHook(() => useSplitSetupViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(guests);
  split.reset().withData(splitFixture());
});

describe("useSplitSetupViewModel (spec 159 section 8)", () => {
  it("SHOULD start from the stored rule AND list the guests that are not in a group", () => {
    const { result } = setup();

    expect(result.current.rule).toBe("EQUAL_ALL");
    expect(result.current.enabled).toBe(true);
    expect(result.current.free.map((guest) => guest.name)).toEqual([
      "João",
      "Bia",
    ]);
    expect(result.current.nameOf("tr-3")).toBe("Bia");
  });

  it("SHOULD join two guests AND separate them again", () => {
    const { result } = setup();

    act(() => result.current.onPick("tr-2"));
    act(() => result.current.onJoin());
    expect(result.current.groups).toEqual([]);

    act(() => result.current.onPick("tr-3"));
    act(() => result.current.onJoin());

    expect(result.current.groups).toEqual([
      { name: "", travelerIds: ["tr-2", "tr-3"] },
    ]);
    expect(result.current.free).toEqual([]);

    act(() => result.current.onSeparate(0));

    expect(result.current.groups).toEqual([]);

    act(() => result.current.onPick("tr-2"));
    act(() => result.current.onPick("tr-2"));
    expect(result.current.picked).toEqual([]);
  });

  it("SHOULD turn the split on with the rule AND the groups, then close", async () => {
    const { result } = setup();

    act(() => result.current.onRule("NONE"));
    act(() => result.current.onPick("tr-2"));
    act(() => result.current.onPick("tr-3"));
    act(() => result.current.onJoin());
    await act(async () => result.current.onSave());

    expect(useCases.setSplitSettingsUseCase.execute).toHaveBeenCalledWith({
      defaultRule: "NONE",
      enabled: true,
      id: "trip-1",
    });
    expect(useCases.setSplitGroupsUseCase.execute).toHaveBeenCalledWith({
      groups: [{ travelerIds: ["tr-2", "tr-3"] }],
      id: "trip-1",
    });
    expect(invalidateTravel).toHaveBeenCalledTimes(1);
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  });

  it("SHOULD turn the split off AND report a failure without closing", async () => {
    const { result } = setup();

    await act(async () => result.current.onTurnOff());

    expect(useCases.setSplitSettingsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false }),
    );

    jest
      .mocked(useCases.setSplitSettingsUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    modalNavigation.closeModal.mockClear();

    await act(async () => result.current.onSave());

    expect(result.current.failed).toBe(true);
    expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  });
});
