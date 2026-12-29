import { renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { getCachedFetcherData } from "@infrastructure/fetcher";

import useOccurrenceParam from "./useOccurrenceParam";
import useRoutineDay from "./useRoutineDay";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("./useRoutineDay");

const occurrence = {
  dueDate: "2026-12-21",
  routineId: "r-1",
  taskId: "t-1",
};
const day = {
  items: [occurrence],
  previous: [],
  routines: { "r-1": { name: "House" } },
  upcoming: [],
  weekGoals: [],
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({
    date: "2026-12-21",
    dueDate: "2026-12-21",
    taskId: "t-1",
  });
  jest
    .mocked(useRoutineDay)
    .mockReturnValue({ data: undefined, isFetching: false } as never);
});

it("SHOULD read the occurrence from the day the Today screen cached AND not fetch", () => {
  jest.mocked(getCachedFetcherData).mockReturnValue([day] as never);

  const { result } = renderHook(() => useOccurrenceParam());

  expect(result.current.occurrence).toBe(occurrence);
  expect(result.current.ref).toEqual({ name: "House" });
  expect(result.current.isLoading).toBe(false);
  expect(useRoutineDay).toHaveBeenCalledWith({
    date: "2026-12-21",
    enabled: false,
  });
});

it("SHOULD fetch the day WHEN the cache has nothing (a deep link)", () => {
  jest.mocked(getCachedFetcherData).mockReturnValue([]);
  jest
    .mocked(useRoutineDay)
    .mockReturnValue({ data: undefined, isFetching: true } as never);

  const { result } = renderHook(() => useOccurrenceParam());

  expect(result.current.isLoading).toBe(true);
  expect(useRoutineDay).toHaveBeenCalledWith({
    date: "2026-12-21",
    enabled: true,
  });
});

it("SHOULD find the occurrence in the fetched day", () => {
  jest.mocked(getCachedFetcherData).mockReturnValue([]);
  jest
    .mocked(useRoutineDay)
    .mockReturnValue({ data: day, isFetching: false } as never);

  const { result } = renderHook(() => useOccurrenceParam());

  expect(result.current.occurrence).toBe(occurrence);
});
