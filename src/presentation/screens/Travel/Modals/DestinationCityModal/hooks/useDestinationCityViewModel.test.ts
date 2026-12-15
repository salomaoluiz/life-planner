import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { tripFixture } from "../../../mocks/fixtures";
import useDestinationCityViewModel from "./useDestinationCityViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getCityCandidatesUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    setDestinationCityUseCase: { execute: jest.fn(), uniqueName: "set-city" },
  },
}));

const candidates = new UseQueryFixture<unknown>();
const trip = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();
const items = [
  { name: "Santiago", region: "Metro", sourceId: 1, timezone: "x" },
  { name: "Santiago", region: "Coquimbo", sourceId: 2, timezone: "x" },
];

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    destinationId: "d-1",
    tripId: "trip-1",
  });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("cities")
        ? candidates.build()
        : trip.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);

  return renderHook(() => useDestinationCityViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  candidates.reset().withData({ items, selectedSourceId: 2 });
  trip.reset().withData(tripFixture());
  save.reset();
});

describe("useDestinationCityViewModel (spec 158 FR 6)", () => {
  it("SHOULD preselect the stored city AND show the destination name and country", () => {
    const { result } = setup();

    expect(result.current.selectedId).toBe(2);
    expect(result.current.selected?.region).toBe("Coquimbo");
    expect(result.current.name).toBe("Lisbon");
    expect(result.current.country).toBe("PT");
  });

  it("SHOULD preselect the first candidate WHEN none was stored", () => {
    candidates.reset().withData({ items, selectedSourceId: undefined });

    expect(setup().result.current.selectedId).toBe(1);
  });

  it("SHOULD choose a candidate AND save it", () => {
    const { result } = setup();

    act(() => result.current.onChoose(1));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      destinationId: "d-1",
      id: "trip-1",
      q: undefined,
      sourceId: 1,
    });
  });

  it("SHOULD not save WITHOUT a candidate", () => {
    candidates.reset().withData({ items: [] });

    const { result } = setup();

    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD forget the choice WHEN the search text changes", () => {
    const { result } = setup();

    act(() => result.current.onChoose(1));
    act(() => result.current.onSearch("Santiago de"));

    expect(result.current.text).toBe("Santiago de");
    expect(result.current.selectedId).toBe(2);
  });

  it("SHOULD refresh the trip data AND close WHEN the city was saved", async () => {
    save.reset().withStatus("success");

    setup();
    await Promise.resolve();
    await Promise.resolve();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD flag a failed load WITHOUT candidates AND a failed save", () => {
    candidates.reset().withError();

    expect(setup().result.current.failed).toBe(true);

    candidates.reset().withData({ items });
    save.reset().withError();

    expect(setup().result.current.failed).toBe(true);
  });
});
