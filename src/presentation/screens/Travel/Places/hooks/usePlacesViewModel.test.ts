import { router, useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import {
  PlacePriority,
  TripPlace,
} from "@domain/entities/travel/TripPlaceEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { placesPageFixture, tripFixture } from "../../mocks/fixtures";
import usePlacesViewModel from "./usePlacesViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    clearPlaceVisitUseCase: { execute: jest.fn(), uniqueName: "undo" },
    deleteTripPlaceUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getTripPlacesUseCase: { execute: jest.fn(), uniqueName: "places" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "trip" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const places = new UseQueryFixture<unknown>();
const undo = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "trip" ? trip.build() : places.build()) as never);

  return renderHook(() => usePlacesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  places.reset().withData(placesPageFixture());
  undo.reset();
  remove.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "remove" ? remove.build() : undo.build()) as never);
  jest.spyOn(Linking, "openURL").mockResolvedValue(true);
});

describe("usePlacesViewModel (spec 149)", () => {
  it("SHOULD group the places by destination AND count the tabs", () => {
    const { result } = setup();

    expect(
      result.current.groups.map((group) => [group.title, group.places.length]),
    ).toEqual([
      ["Lisbon", 1],
      ["Porto", 1],
      [undefined, 1],
    ]);
    expect(result.current.counts).toEqual({ must: 1, total: 3, visited: 1 });
    expect(result.current.doneCount).toBe(1);
    expect(result.current.todoCount).toBe(2);
    expect(result.current.estimate?.brl).toBe(13180);
    expect(result.current.canWrite).toBe(true);
  });

  it("SHOULD filter by tab, category, priority AND the name", () => {
    const { result } = setup();

    act(() => result.current.onTab("done"));
    expect(result.current.visibleCount).toBe(1);
    act(() => result.current.onTab("all"));
    act(() => result.current.onCategory("cat-1"));
    expect(result.current.visibleCount).toBe(1);
    act(() => result.current.onCategory(undefined));
    act(() => result.current.onPriority(PlacePriority.MAYBE));
    expect(result.current.visibleCount).toBe(1);
    act(() => result.current.onPriority(undefined));
    act(() => result.current.onQuery("belem"));
    expect(result.current.visibleCount).toBe(1);
    expect(result.current.menu).toBeUndefined();
  });

  it("SHOULD open the form, the visit modal AND the maps link of a place", () => {
    const { result } = setup();
    const lello = placesPageFixture().items[0];

    act(() => result.current.onAdd());
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_form",
      {
        tripId: "trip-1",
      },
    );
    act(() => result.current.onEdit(lello));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_form",
      {
        placeId: "place-1",
        tripId: "trip-1",
      },
    );
    act(() => result.current.onVisit(lello));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_visit",
      {
        placeId: "place-1",
        tripId: "trip-1",
      },
    );
    act(() => result.current.onOpenMaps(lello));
    expect(Linking.openURL).toHaveBeenCalledWith(
      "https://www.google.com/maps/search/?api=1&query=Livraria%20Lello%2C%20Porto%2C%20Portugal",
    );
  });

  it("SHOULD undo a visit AND delete a place after the confirmation", () => {
    const { result } = setup();
    const lello = placesPageFixture().items[0];

    act(() => result.current.onUndo(lello));
    expect(undo.value.mutate).toHaveBeenCalledWith("place-1");

    act(() => result.current.onDeleteRequest(lello));
    expect(result.current.pendingDelete?.id).toBe("place-1");
    act(() => result.current.onDeleteCancel());
    expect(result.current.pendingDelete).toBeUndefined();
    act(() => result.current.onDeleteRequest(lello));
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("place-1");
  });

  it("SHOULD refresh the travel data WHEN a write succeeds", () => {
    remove.value.status = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD be read only for an archived family AND go back to the trip", () => {
    places.reset().withData(placesPageFixture({ canWrite: false }));
    const { result } = setup();

    expect(result.current.canWrite).toBe(false);
    act(() => result.current.onBack());
    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });
  });

  it("SHOULD report a failed read AND load while nothing came yet", () => {
    places.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.places.error");

    places.reset().withIsFetching(true);
    const { result } = setup();

    expect(result.current.isLoading).toBe(true);
    expect(result.current.hasPlaces).toBe(false);
  });

  function byId(groups: { places: TripPlace[] }[], id: string): TripPlace {
    return groups
      .flatMap((group) => group.places)
      .find((place) => place.id === id) as TripPlace;
  }

  it("SHOULD describe where a place is scheduled AND open the day picker (spec 150 FR 15)", () => {
    const base = placesPageFixture();

    places.withData(
      placesPageFixture({
        items: [
          { ...base.items[0], scheduledOn: ["2027-04-14"] },
          { ...base.items[1], scheduledOn: ["2027-04-13", "2027-04-16"] },
          base.items[2],
        ],
      }),
    );

    const { result } = setup();

    expect(
      result.current.scheduleLine(
        byId(result.current.groups, base.items[0].id),
      ),
    ).toEqual({
      key: "dayLine",
      params: { date: expect.stringContaining("Apr 14"), number: 3 },
    });
    expect(
      result.current.scheduleLine(
        byId(result.current.groups, base.items[1].id),
      ),
    ).toEqual({
      key: "dayLineMany",
      params: { list: "2, 5" },
    });
    expect(
      result.current.scheduleLine(
        byId(result.current.groups, base.items[2].id),
      ),
    ).toBeUndefined();

    act(() => result.current.onSchedule(base.items[0]));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_day_picker",
      {
        placeId: base.items[0].id,
        tripId: "trip-1",
      },
    );
  });
});
