import { router, useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { itineraryFixture, tripFixture } from "../../mocks/fixtures";
import useItineraryViewModel from "./useItineraryViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createItineraryItemUseCase: { execute: jest.fn(), uniqueName: "schedule" },
    deleteItineraryItemUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getItineraryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
    reorderItineraryDayUseCase: { execute: jest.fn(), uniqueName: "reorder" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const page = new UseQueryFixture<unknown>();
const schedule = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const reorder = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : page.build()) as never);

  return renderHook(() => useItineraryViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  page.reset().withData(itineraryFixture());
  schedule.reset();
  remove.reset();
  reorder.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    if (props.cacheKey[0] === "schedule") {
      return schedule.build();
    }

    return props.cacheKey[0] === "remove" ? remove.build() : reorder.build();
  }) as never);
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("useItineraryViewModel (spec 150)", () => {
  it("SHOULD build the day rows with the city, the heading AND the items", () => {
    const { result } = setup();
    const first = result.current.rows[0];

    expect(result.current.rows).toHaveLength(3);
    expect(first.city).toBe("Lisbon");
    expect(first.heading).toContain("Mon, Apr 12");
    expect(first.items.map((entry) => entry.place?.name ?? null)).toEqual([
      "Livraria Lello",
      null,
    ]);
    expect(first.items[0].category?.name).toBe("Food");
    expect(result.current.counts.planned).toBe(2);
    expect(result.current.canWrite).toBe(true);
    expect(result.current.isEmpty).toBe(false);
  });

  it("SHOULD group the places to schedule AND the items outside the dates", () => {
    const { result } = setup();

    expect(result.current.groups.map((group) => group.key)).toEqual(["none"]);
    expect(result.current.outside[0].items[0].item.id).toBe("item-4");
  });

  it("SHOULD open the route of a day with two places AND tell when it was cut", () => {
    const base = itineraryFixture();

    page.withData(
      itineraryFixture({
        days: [
          {
            ...base.days[0],
            items: [
              { ...base.days[0].items[0] },
              { ...base.days[1].items[0], id: "item-9" },
            ],
          },
        ],
      }),
    );

    const { result } = setup();
    const route = result.current.rows[0].route;

    expect(route?.url).toContain("https://www.google.com/maps/dir/");
    act(() => result.current.onRoute(route!.url, true));
    expect(Linking.openURL).toHaveBeenCalledWith(route!.url);
    expect(result.current.routeCut).toBe(true);
  });

  it("SHOULD schedule a place on the target day, today first, else the first day", () => {
    const { result } = setup();
    const place = itineraryFixture().places[2];

    expect(result.current.effectiveTarget).toBe("2027-04-12");
    act(() => result.current.onTarget("2027-04-13"));
    act(() => result.current.onSchedule(place));
    expect(schedule.value.mutate).toHaveBeenCalledWith({
      day: "2027-04-13",
      kind: "PLACE",
      placeId: "place-3",
      tripId: "trip-1",
    });
  });

  it("SHOULD reorder a day with the item one step up or down AND leave the ends", () => {
    const { result } = setup();
    const day = result.current.rows[0].day;

    act(() => result.current.onMoveDown(day, day.items[0]));
    expect(reorder.value.mutate).toHaveBeenCalledWith({
      date: "2027-04-12",
      itemIds: ["item-2", "item-1"],
      tripId: "trip-1",
    });
    act(() => result.current.onMoveUp(day, day.items[1]));
    expect(reorder.value.mutate).toHaveBeenLastCalledWith({
      date: "2027-04-12",
      itemIds: ["item-2", "item-1"],
      tripId: "trip-1",
    });
  });

  it("SHOULD remove an item AND refetch the travel root after a write", () => {
    const { rerender, result } = setup();

    act(() => result.current.onRemove(result.current.rows[0].day.items[0]));
    expect(remove.value.mutate).toHaveBeenCalledWith("item-1");

    remove.value.status = "success";
    rerender({});
    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD open the modals with the ids of the trip AND navigate", () => {
    const { result } = setup();
    const item = result.current.rows[0].day.items[0];
    const day = result.current.rows[0].day;

    act(() => result.current.onAddItem("2027-04-12"));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_item",
      { day: "2027-04-12", tripId: "trip-1" },
    );
    act(() => result.current.onEdit(item));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_item",
      { itemId: "item-1", tripId: "trip-1" },
    );
    act(() => result.current.onEditDay("2027-04-12"));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_itinerary_day",
      { date: "2027-04-12", tripId: "trip-1" },
    );
    act(() => result.current.onMoveDay(item));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_day_picker",
      {
        itemId: "item-1",
        tripId: "trip-1",
      },
    );
    act(() => result.current.onScheduleOn(itineraryFixture().places[2]));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_day_picker",
      {
        placeId: "place-3",
        tripId: "trip-1",
      },
    );
    act(() => result.current.onVisit(item, day));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_visit",
      {
        date: "2027-04-12",
        placeId: "place-1",
        tripId: "trip-1",
      },
    );
    act(() => result.current.onVisit(day.items[1], day));
    act(() => result.current.onPlaces());
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/places",
    });
    act(() => result.current.onBack());
    expect(router.replace).toHaveBeenCalled();
  });

  it("SHOULD open the maps link of a place AND pick a tab", () => {
    const { result } = setup();

    act(() => result.current.onMaps(itineraryFixture().places[0]));
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining("google.com/maps/search"),
    );
    act(() => result.current.onTab("todo"));
    expect(result.current.tabKey).toBe("todo");
    act(() => result.current.onMenu("item-1"));
    expect(result.current.menu).toBe("item-1");
  });

  it("SHOULD show the empty itinerary, the loading AND the error states", () => {
    page.withData(
      itineraryFixture({
        counts: { days: 3, items: 0, outside: 0, planned: 0, toSchedule: 0 },
        days: [],
        outside: [],
        places: [],
        toSchedule: [],
      }),
    );
    expect(setup().result.current.isEmpty).toBe(true);

    page.reset();
    page.value.isFetching = true;
    expect(setup().result.current.isLoading).toBe(true);

    page.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.itinerary.error");
  });

  it("SHOULD be read only for a read only trip", () => {
    trip.withData(tripFixture({ readOnly: true }));

    expect(setup().result.current.canWrite).toBe(false);
  });
});
