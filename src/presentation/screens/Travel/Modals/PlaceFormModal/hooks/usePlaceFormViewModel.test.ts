import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { PlacePriority } from "@domain/entities/travel/TripPlaceEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  placeCategoriesFixture,
  placesPageFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import { NO_DESTINATION } from "../../../models/placeModel";
import usePlaceFormViewModel from "./usePlaceFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "pt-BR" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createPlaceCategoryUseCase: { execute: jest.fn(), uniqueName: "category" },
    createTripPlaceUseCase: { execute: jest.fn(), uniqueName: "create" },
    deleteTripPlaceUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getFxRateUseCase: { execute: jest.fn() },
    getPlaceCategoriesUseCase: { execute: jest.fn() },
    getTripPlacesUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    updateTripPlaceUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const places = new UseQueryFixture<unknown>();
const categories = new UseQueryFixture<unknown>();
const rate = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const category = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string> = { tripId: "trip-1" }) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest.mocked(useQuery).mockImplementation((({
    cacheKey,
  }: {
    cacheKey: string[];
  }) => {
    const map: Record<string, UseQueryFixture<unknown>> = {
      fxRate: rate,
      placeCategories: categories,
      places,
      trip,
    };

    return map[cacheKey[1]].build();
  }) as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    const map: Record<string, UseMutationFixture<unknown, unknown>> = {
      category,
      remove,
      update,
    };

    return (map[props.cacheKey[0]] ?? create).build();
  }) as never);

  return renderHook(() => usePlaceFormViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  places.reset().withData(placesPageFixture());
  categories.reset().withData(placeCategoriesFixture());
  rate.reset().withData({
    currency: "EUR",
    date: "x",
    quotedAt: "x",
    rate: "6",
    source: "x",
  });
  [create, update, remove, category].forEach((item) => item.reset());
});

describe("usePlaceFormViewModel (spec 149)", () => {
  it("SHOULD fill the name from a long Maps link only when the name is empty AND hint a short link", () => {
    const { result } = setup();

    act(() =>
      result.current.onMapsUrlChange(
        "https://www.google.com/maps/place/Livraria+Lello/@41.14,-8.61",
      ),
    );
    expect(result.current.name).toBe("Livraria Lello");
    expect(result.current.linkHint).toBe("filled");

    // Typing the link keeps refreshing the name the link filled in.
    act(() =>
      result.current.onMapsUrlChange(
        "https://www.google.com/maps/place/Livraria+Lello+Porto/@41.14",
      ),
    );
    expect(result.current.name).toBe("Livraria Lello Porto");

    act(() => result.current.onNameChange("Mine"));
    act(() =>
      result.current.onMapsUrlChange(
        "https://www.google.com/maps/place/Other/",
      ),
    );
    expect(result.current.name).toBe("Mine");
    expect(result.current.linkHint).toBeUndefined();

    act(() => result.current.onMapsUrlChange("https://maps.app.goo.gl/abc"));
    expect(result.current.linkHint).toBe("short");
  });

  it("SHOULD refuse a place without a name", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(result.current.nameError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD create the place with the suggested category, the cost in the trip currency AND the language", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("Livraria Lello"));
    act(() => result.current.onDestinationChange("d-2"));
    act(() => result.current.onPriorityChange("MUST"));
    act(() => result.current.onCurrencyChange("EUR"));
    act(() => result.current.onCostChange(1500));
    act(() =>
      result.current.onPickCategory({ key: "BEACH", kind: "suggestion" }),
    );
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      address: null,
      categorySuggestionKey: "BEACH",
      cost: { amount: 1500, currency: "EUR" },
      destinationId: "d-2",
      language: "pt-BR",
      mapsUrl: null,
      name: "Livraria Lello",
      notes: null,
      openingHours: null,
      priority: PlacePriority.MUST,
      tripId: "trip-1",
    });
    expect(result.current.approxBrl).toBe(9000);
  });

  it("SHOULD offer the trip currency only WHEN the trip has one AND preselect the only destination", () => {
    trip.reset().withData(
      tripFixture({
        currency: undefined,
        destinations: [{ countryCode: "PT", id: "d-1", name: "Lisbon" }],
      }),
    );
    const { result } = setup();

    expect(result.current.currencyOptions).toEqual([]);
    expect(result.current.destinationId).toBe("d-1");
    act(() => result.current.onDestinationChange(NO_DESTINATION));
    expect(result.current.destinationId).toBeUndefined();
  });

  it("SHOULD create a category from the picker, select it AND filter by the typed text", () => {
    const { rerender, result } = setup();

    act(() => result.current.onCategoryQueryChange("tou"));
    // "Tours" is archived, so the picker hides it; "Food" does not match.
    expect(result.current.categories).toEqual([]);
    act(() => result.current.onCategoryQueryChange("foo"));
    expect(result.current.categories.map((item) => item.name)).toEqual([
      "Food",
    ]);
    act(() => result.current.onCategoryQueryChange("Wine bars"));
    act(() => result.current.onCreateCategory());

    expect(category.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Wine bars",
        ownerId: "f-1",
        ownerType: "FAMILY",
      }),
    );

    category.value.status = "success";
    category.value.data = { id: "cat-new" };
    rerender({});
    expect(result.current.choice).toEqual({ id: "cat-new", kind: "existing" });
    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD start from the stored place, keep its archived category AND update it with nulls for what was cleared", () => {
    places.reset().withData(
      placesPageFixture({
        items: [
          {
            address: "Rua A",
            categoryId: "cat-2",
            cost: { amount: 500, currency: "BRL" },
            destinationId: "d-1",
            id: "place-1",
            mapsUrl: "https://maps.app.goo.gl/x",
            name: "Lello",
            notes: "n",
            openingHours: "9-19",
            priority: PlacePriority.MAYBE,
          },
        ],
      }),
    );
    const { result } = setup({ placeId: "place-1", tripId: "trip-1" });

    expect(result.current.name).toBe("Lello");
    expect(result.current.isEditing).toBe(true);
    expect(result.current.showExtra).toBe(true);
    expect(result.current.selectedCategory?.name).toBe("Tours");
    act(() => result.current.onMapsUrlChange(""));
    act(() => result.current.onPickCategory({ kind: "none" }));
    act(() => result.current.onCostChange(0));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        categoryId: null,
        cost: null,
        id: "place-1",
        mapsUrl: null,
      }),
    );
  });

  it("SHOULD say not found for a place that is not in the trip AND delete after the confirmation", () => {
    expect(
      setup({ placeId: "ghost", tripId: "trip-1" }).result.current.isNotFound,
    ).toBe(true);

    const { result } = setup({ placeId: "place-1", tripId: "trip-1" });

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmingDelete).toBe(true);
    act(() => result.current.onDeleteCancel());
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("place-1");
  });

  it("SHOULD close after a save AND map a server refusal to its message", () => {
    create.value.status = "success";
    setup();
    expect(modalNavigation.closeModal).toHaveBeenCalled();

    create.reset();
    create.value.error = new TripRefused("MAPS_URL_INVALID") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeForm.errors.MAPS_URL_INVALID",
    );

    create.reset();
    create.value.error = new TripRefused("OTHER") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeForm.errors.generic",
    );
  });
});
