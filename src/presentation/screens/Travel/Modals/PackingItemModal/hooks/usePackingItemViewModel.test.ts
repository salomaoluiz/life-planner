import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { packingFixture, tripFixture } from "../../../mocks/fixtures";
import usePackingItemViewModel from "./usePackingItemViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Stock/hooks/useCurrentUserId", () => ({
  __esModule: true,
  default: () => "u-1",
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createPackingItemsUseCase: { execute: jest.fn(), uniqueName: "create" },
    deletePackingItemUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getTripPackingUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    updatePackingItemUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const packing = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ tripId: "trip-1", ...params });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("packing")
        ? packing.build()
        : trip.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ create, delete: remove, update })[
        props.cacheKey[0] as "create"
      ].build()) as never);

  return renderHook(() => usePackingItemViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  packing.reset().withData(packingFixture());
  create.reset();
  update.reset();
  remove.reset();
});

describe("usePackingItemViewModel (spec 156 FR 24)", () => {
  it("SHOULD refuse an empty name, an empty category AND a quantity that does not fit the mode", () => {
    const { result } = setup();

    act(() => result.current.onSave());
    expect(result.current.nameError).toBe(true);
    expect(result.current.categoryError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onNameChange("Socks"));
    act(() => result.current.onCategoryChange("Clothes"));
    act(() => result.current.onModeChange("PER_DAY"));
    act(() => result.current.onQuantityChange("30"));
    act(() => result.current.onSave());
    expect(result.current.quantityError).toBe(true);

    act(() => result.current.onQuantityChange("2"));
    act(() => result.current.onQuantityMaxChange("1000"));
    act(() => result.current.onSave());
    expect(result.current.quantityError).toBe(true);

    act(() => result.current.onModeChange("FIXED"));
    act(() => result.current.onQuantityChange(""));
    act(() => result.current.onSave());
    expect(result.current.quantityError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();
  });
  it("SHOULD create with the per day quantity, the whose, the note AND to buy, showing the trip count", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("  Socks "));
    act(() => result.current.onCategoryChange(" Clothes "));
    act(() => result.current.onModeChange("PER_DAY"));
    act(() => result.current.onQuantityChange("1a"));
    act(() => result.current.onQuantityMaxChange("7"));
    act(() => result.current.onNotesChange(" wool "));
    act(() => result.current.onTravelerChange("tr-2"));
    act(() => result.current.onToBuyChange());

    expect(result.current.effective).toBe(7);
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      category: "Clothes",
      name: "Socks",
      notes: "wool",
      perTraveler: undefined,
      quantity: 1,
      quantityMax: 7,
      quantityMode: "PER_DAY",
      toBuy: true,
      travelerId: "tr-2",
      tripId: "trip-1",
    });
  });
  it("SHOULD create a fixed item with no note AND one for each traveler dropping the whose", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("Tops"));
    act(() => result.current.onCategoryChange("Clothes"));
    act(() => result.current.onModeChange("FIXED"));
    act(() => result.current.onQuantityChange("10"));
    act(() => result.current.onTravelerChange("tr-2"));
    act(() => result.current.onPerTravelerChange());
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        notes: null,
        perTraveler: true,
        quantity: 10,
        quantityMax: null,
        quantityMode: "FIXED",
        travelerId: undefined,
      }),
    );
  });
  it("SHOULD create with no quantity AND to shared", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("Belt"));
    act(() => result.current.onCategoryChange("Clothes"));
    act(() => result.current.onTravelerChange("shared"));
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        quantity: null,
        quantityMode: "NONE",
        travelerId: undefined,
      }),
    );
    expect(result.current.effective).toBeUndefined();
  });
  it("SHOULD suggest the categories of the list AND the presets not used yet", () => {
    const { result } = setup();

    expect(result.current.inList).toEqual(["Clothes", "Toiletries"]);
    expect(result.current.suggested).not.toContain("CLOTHES");
    expect(result.current.suggested).toContain("SHOES");

    act(() => result.current.onCategoryChange("Afazeres"));
    expect(result.current.categoryHint).toBe(true);
    act(() => result.current.onCategoryChange("Clothes"));
    expect(result.current.categoryHint).toBe(false);
  });
  it("SHOULD fill the form of an existing item, say who packed it AND update it", () => {
    const { result } = setup({ itemId: "pk-1" });

    expect(result.current.isEditing).toBe(true);
    expect(result.current.name).toBe("Socks");
    expect(result.current.mode).toBe("PER_DAY");
    expect(result.current.quantity).toBe("1");
    expect(result.current.quantityMax).toBe("7");
    expect(result.current.travelerId).toBe("tr-1");
    expect(result.current.packedLine).toMatchObject({ key: "packedByYou" });

    act(() => result.current.onModeChange("NONE"));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "pk-1",
        quantity: null,
        quantityMax: null,
        quantityMode: "NONE",
        travelerId: "tr-1",
      }),
    );
  });
  it("SHOULD delete after the confirmation", () => {
    const { result } = setup({ itemId: "pk-1" });

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("pk-1");
    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmDelete).toBe(false);
  });
  it("SHOULD not delete without an item AND show the note on the phone", () => {
    const { result } = setup();

    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).not.toHaveBeenCalled();
    act(() => result.current.onShowNotes());
    expect(result.current.showNotes).toBe(true);
  });
  it("SHOULD say not found for an unknown item", () => {
    expect(setup({ itemId: "nope" }).result.current.isNotFound).toBe(true);
  });
  it("SHOULD invalidate AND close WHEN the write succeeds", () => {
    create.value.status = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
  it("SHOULD map the limit AND any other failure", () => {
    create.value.error = new TripRefused("TRIP_PACKING_LIMIT") as never;
    expect(setup().result.current.failureKey).toBe("travel.packingForm.limit");

    create.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe("travel.packingForm.error");

    create.value.error = new TripRefused("PACKING_TRAVELER_INVALID") as never;
    expect(setup().result.current.failureKey).toBe("travel.packingForm.error");
  });
});
