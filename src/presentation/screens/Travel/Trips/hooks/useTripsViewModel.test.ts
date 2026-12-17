import { useIsFocused } from "@react-navigation/native";
import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripGroup, TripStatus } from "@domain/entities/travel/TripEntities";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";

import { owners, tripFixture } from "../../mocks/fixtures";
import useTripsViewModel from "./useTripsViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: jest.fn(() => true),
}));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripsUseCase: { execute: jest.fn(), uniqueName: "get_trips" },
  },
}));

const counts = {
  cancelled: 1,
  ideas: 3,
  inProgress: 1,
  past: 2,
  upcoming: 2,
};
const refetch = jest.fn();

function page(
  items: ReturnType<typeof tripFixture>[],
  nextCursor: null | string = null,
) {
  return { counts, items, nextCursor };
}

function setup(data: unknown, extra: Record<string, unknown> = {}) {
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useQuery)
    .mockReturnValue({ data, isFetching: false, refetch, ...extra } as never);

  return renderHook(() => useTripsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useIsFocused).mockReturnValue(true);
  jest.mocked(useLocalSearchParams).mockReturnValue({});
});

it("SHOULD read the current trips first AND split them into in progress and upcoming", () => {
  const { result } = setup(
    page([
      tripFixture({ id: "a", status: TripStatus.IN_PROGRESS }),
      tripFixture({ id: "b" }),
    ]),
  );

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "travel",
    "trips",
    "CURRENT",
    "",
    "false",
  ]);
  expect(result.current.inProgress.map((trip) => trip.id)).toEqual(["a"]);
  expect(result.current.upcoming.map((trip) => trip.id)).toEqual(["b"]);
  expect(result.current.counts).toEqual(counts);
  expect(result.current.showOwnerChip).toBe(true);
  expect(result.current.isEmpty).toBe(false);
  expect(refetchStaleFetcherData).toHaveBeenCalledWith([["travel"]]);
});

it("SHOULD group the past trips by start year, newest first, AND ask for the cancelled ones on request", () => {
  const { result } = setup(
    page([
      tripFixture({
        id: "a",
        startDate: "2026-05-01",
        status: TripStatus.DONE,
      }),
      tripFixture({
        id: "b",
        startDate: "2026-02-01",
        status: TripStatus.CANCELLED,
      }),
      tripFixture({
        id: "c",
        startDate: "2025-08-01",
        status: TripStatus.DONE,
      }),
    ]),
  );

  act(() => result.current.onTabChange("past"));
  act(() => result.current.onShowCancelledChange(true));

  expect(jest.mocked(useQuery).mock.calls.at(-1)?.[0].cacheKey).toEqual([
    "travel",
    "trips",
    "PAST",
    "",
    "true",
  ]);
  expect(
    result.current.pastGroups.map((group) => [
      group.year,
      group.items.map((i) => i.id),
    ]),
  ).toEqual([
    ["2026", ["a", "b"]],
    ["2025", ["c"]],
  ]);
});

it("SHOULD fetch the page with the day of the caller", async () => {
  setup(page([]));
  const options = jest.mocked(useQuery).mock.calls[0][0];

  jest.mocked(useCases.getTripsUseCase.execute).mockResolvedValue(page([]));
  await options.fetch();

  expect(useCases.getTripsUseCase.execute).toHaveBeenCalledWith({
    group: TripGroup.CURRENT,
    includeCancelled: false,
    today: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  });
});

it("SHOULD load the next page with its cursor AND append it", async () => {
  const { result } = setup(page([tripFixture({ id: "a" })], "1:2027-01-01|a"));

  expect(result.current.canLoadMore).toBe(true);
  jest
    .mocked(useCases.getTripsUseCase.execute)
    .mockResolvedValue(page([tripFixture({ id: "b" })], null));

  await act(async () => result.current.onLoadMore());

  expect(useCases.getTripsUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({
      cursor: "1:2027-01-01|a",
      group: TripGroup.CURRENT,
    }),
  );
  expect(result.current.upcoming.map((trip) => trip.id)).toEqual(["a", "b"]);
  expect(result.current.canLoadMore).toBe(false);

  await act(async () => result.current.onLoadMore());
  expect(useCases.getTripsUseCase.execute).toHaveBeenCalledTimes(1);
});

it("SHOULD be empty when no trip exists at all AND show the loading and error states", () => {
  const empty = setup({
    counts: { cancelled: 0, ideas: 0, inProgress: 0, past: 0, upcoming: 0 },
    items: [],
    nextCursor: null,
  });

  expect(empty.result.current.isEmpty).toBe(true);
  expect(setup(undefined, { isFetching: true }).result.current.isLoading).toBe(
    true,
  );
  expect(
    setup(undefined, { error: new Error("x") }).result.current.errorKey,
  ).toBe("travel.list.error");
});

it("SHOULD open the new trip form, the detail of a trip AND retry", async () => {
  const { result } = setup(page([]));

  result.current.onNewPress();
  result.current.onTripPress("trip-1");
  await result.current.onRetry();

  expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_trip_form");
  expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1");
  expect(refetch).toHaveBeenCalled();
});

it("SHOULD read the Ideas tab from the URL, fetch the IDEAS group, keep the tab in the URL AND open the idea actions (spec 164)", () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tab: "ideas" });
  const idea = tripFixture({
    endDate: undefined,
    estimate: null,
    id: "idea-1",
    idea: { durationDays: 6, placeCount: 0, whenMonth: null, whenYear: 2027 },
    startDate: undefined,
    status: TripStatus.IDEA,
  });
  const { result } = setup(page([idea]));

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "travel",
    "trips",
    "IDEAS",
    "",
    "false",
  ]);
  expect(result.current.tab).toBe("ideas");
  expect(result.current.ideas.map((item) => item.id)).toEqual(["idea-1"]);
  expect(result.current.upcoming).toEqual([]);
  expect(result.current.inProgress).toEqual([]);

  act(() => result.current.onTabChange("past"));
  expect(router.setParams).toHaveBeenCalledWith({ tab: "past" });
  act(() => result.current.onTabChange("upcoming"));
  expect(router.setParams).toHaveBeenCalledWith({ tab: undefined });
  act(() => result.current.onTabChange("ideas"));
  expect(router.setParams).toHaveBeenCalledWith({ tab: "ideas" });

  result.current.onNewIdeaPress();
  result.current.onPlanPress("idea-1");

  expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_trip_form", {
    mode: "idea",
  });
  expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_plan", {
    id: "idea-1",
  });
});

it("SHOULD fetch the IDEAS group AND not be empty when only ideas exist (spec 164)", async () => {
  const idea = tripFixture({
    endDate: undefined,
    estimate: null,
    id: "idea-1",
    idea: {
      durationDays: null,
      placeCount: 0,
      whenMonth: null,
      whenYear: null,
    },
    startDate: undefined,
    status: TripStatus.IDEA,
  });
  jest.mocked(useLocalSearchParams).mockReturnValue({ tab: "ideas" });
  const { result } = setup({
    counts: { cancelled: 0, ideas: 1, inProgress: 0, past: 0, upcoming: 0 },
    items: [idea],
    nextCursor: null,
  });

  const options = jest.mocked(useQuery).mock.calls[0][0];

  jest.mocked(useCases.getTripsUseCase.execute).mockResolvedValue({
    counts: { cancelled: 0, ideas: 1, inProgress: 0, past: 0, upcoming: 0 },
    items: [idea],
    nextCursor: null,
  });
  await options.fetch();

  expect(useCases.getTripsUseCase.execute).toHaveBeenCalledWith({
    group: TripGroup.IDEAS,
    includeCancelled: false,
    today: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  });
  expect(result.current.isEmpty).toBe(false);
});

it("SHOULD group a past trip without a start date under an empty year, ignore an unknown tab AND skip refetch WHEN unfocused (spec 164)", () => {
  jest.mocked(useIsFocused).mockReturnValue(false);
  const { result } = setup(
    page([
      tripFixture({
        id: "no-date",
        startDate: undefined,
        status: TripStatus.DONE,
      }),
    ]),
  );

  expect(refetchStaleFetcherData).not.toHaveBeenCalled();
  expect(
    result.current.pastGroups.map((group) => [
      group.year,
      group.items.map((item) => item.id),
    ]),
  ).toEqual([["", ["no-date"]]]);

  act(() => result.current.onTabChange("bogus"));

  expect(result.current.tab).toBe("upcoming");
  expect(router.setParams).toHaveBeenCalledWith({ tab: undefined });
});
