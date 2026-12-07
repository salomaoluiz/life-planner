import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { owners, placeCategoriesFixture } from "../../mocks/fixtures";
import usePlaceCategoriesViewModel from "./usePlaceCategoriesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    deletePlaceCategoryUseCase: { execute: jest.fn(), uniqueName: "remove" },
    getPlaceCategoriesUseCase: { execute: jest.fn() },
    updatePlaceCategoryUseCase: { execute: jest.fn(), uniqueName: "archive" },
  },
}));

const categories = new UseQueryFixture<unknown>();
const archive = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest.mocked(useQuery).mockReturnValue(categories.build() as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "remove"
        ? remove.build()
        : archive.build()) as never);

  return renderHook(() => usePlaceCategoriesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  categories.reset().withData(placeCategoriesFixture());
  archive.reset();
  remove.reset();
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
});

describe("usePlaceCategoriesViewModel (spec 149)", () => {
  it("SHOULD list the categories of the first owner AND offer the owner switch WHEN there are several", () => {
    const { result } = setup();

    expect(result.current.items).toHaveLength(2);
    expect(result.current.owner?.id).toBe("u-1");
    expect(result.current.showOwnerSwitch).toBe(true);
    expect(result.current.canWrite).toBe(true);
    expect(result.current.suggestions).toHaveLength(1);

    act(() => result.current.onOwnerChange("f-1"));
    expect(result.current.owner?.id).toBe("f-1");
  });

  it("SHOULD open the editor to add AND to edit with the owner", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onEdit(result.current.items[0]));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_category",
      {
        ownerId: "u-1",
        ownerType: OwnerType.USER,
      },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_place_category",
      {
        categoryId: "cat-1",
        ownerId: "u-1",
        ownerType: OwnerType.USER,
      },
    );
  });

  it("SHOULD archive and reactivate AND delete after the confirmation", () => {
    const { result } = setup();

    act(() => result.current.onArchiveToggle(result.current.items[0]));
    expect(archive.value.mutate).toHaveBeenCalledWith({
      archived: true,
      id: "cat-1",
    });
    act(() => result.current.onArchiveToggle(result.current.items[1]));
    expect(archive.value.mutate).toHaveBeenLastCalledWith({
      archived: false,
      id: "cat-2",
    });

    act(() => result.current.onDeleteRequest(result.current.items[1]));
    expect(result.current.pendingDelete?.id).toBe("cat-2");
    act(() => result.current.onDeleteCancel());
    act(() => result.current.onDeleteRequest(result.current.items[1]));
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("cat-2");
  });

  it("SHOULD point to the archive WHEN the server says a place uses the category", () => {
    const { rerender, result } = setup();

    act(() => result.current.onDeleteRequest(result.current.items[0]));
    expect(result.current.blocked).toBeUndefined();

    remove.value.error = new TripRefused("PLACE_CATEGORY_IN_USE") as never;
    rerender({});

    expect(result.current.blocked?.id).toBe("cat-1");
    expect(result.current.pendingDelete).toBeUndefined();
  });

  it("SHOULD refresh after a write AND be read only for an archived owner", () => {
    archive.value.status = "success";
    setup();
    expect(invalidateTravel).toHaveBeenCalled();

    categories.reset().withData(placeCategoriesFixture({ readOnly: true }));
    expect(setup().result.current.canWrite).toBe(false);
  });

  it("SHOULD report a failed read AND load while nothing came yet", () => {
    categories.reset().withError();
    expect(setup().result.current.errorKey).toBe(
      "travel.placeCategories.error",
    );

    categories.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);
  });
});
