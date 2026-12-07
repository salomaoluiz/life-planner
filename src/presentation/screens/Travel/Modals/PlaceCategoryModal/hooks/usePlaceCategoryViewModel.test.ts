import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { placeCategoriesFixture } from "../../../mocks/fixtures";
import usePlaceCategoryViewModel from "./usePlaceCategoryViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createPlaceCategoryUseCase: { execute: jest.fn(), uniqueName: "create" },
    getPlaceCategoriesUseCase: { execute: jest.fn() },
    updatePlaceCategoryUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const categories = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ ownerId: "u-1", ownerType: "USER", ...params });
  jest.mocked(useQuery).mockReturnValue(categories.build() as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "update"
        ? update.build()
        : create.build()) as never);

  return renderHook(() => usePlaceCategoryViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  categories.reset().withData(placeCategoriesFixture());
  create.reset();
  update.reset();
});

describe("usePlaceCategoryViewModel (spec 149)", () => {
  it("SHOULD create a category of the owner with a name, a color AND an icon", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("  Wine bars "));
    act(() => result.current.onSwatchChange("#9C36B5"));
    act(() => result.current.onIconChange("glass-cocktail"));
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      icon: "glass-cocktail",
      name: "Wine bars",
      ownerId: "u-1",
      ownerType: "USER",
      swatch: "#9C36B5",
    });
    expect(result.current.isEditing).toBe(false);
  });

  it("SHOULD refuse an empty name without calling the server", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(result.current.nameError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD start from the stored category AND update it", () => {
    const { result } = setup({ categoryId: "cat-1" });

    expect(result.current.name).toBe("Food");
    expect(result.current.swatch).toBe("tone-food");
    expect(result.current.isEditing).toBe(true);
    act(() => result.current.onNameChange("Dinner"));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith({
      icon: "food",
      id: "cat-1",
      name: "Dinner",
      swatch: "tone-food",
    });
  });

  it("SHOULD close after saving AND tell the name is in use, the limit or a generic failure", () => {
    create.value.status = "success";
    setup();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();

    create.reset();
    create.value.error = new TripRefused("PLACE_CATEGORY_NAME_IN_USE") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeCategories.nameInUse",
    );

    create.reset();
    create.value.error = new TripRefused("PLACE_CATEGORIES_LIMIT") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeCategories.form.PLACE_CATEGORIES_LIMIT",
    );

    create.reset();
    create.value.error = new TripRefused("OTHER") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeCategories.form.generic",
    );

    create.reset();
    create.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.placeCategories.form.generic",
    );
  });
});
