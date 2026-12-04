import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { resetInvestmentOwnerFilter } from "@screens/Investment/hooks/useInvestmentOwnerFilter";

import { makeGroup } from "../mocks/fixtures";
import useMatrixViewModel from "./useMatrixViewModel";

jest.mock("@presentation/hooks/useOwners");
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentMatrixGroupsUseCase: { execute: jest.fn(), uniqueName: "get" },
    reorderInvestmentMatrixGroupsUseCase: {
      execute: jest.fn(),
      uniqueName: "reorder",
    },
    updateInvestmentMatrixGroupUseCase: {
      execute: jest.fn(),
      uniqueName: "update",
    },
  },
}));

const personal = new OwnerDTO({
  id: "user-id",
  name: "Alice",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Family",
  type: OwnerType.FAMILY,
});
const query = new UseQueryFixture<MatrixGroup[]>();
const update = new UseMutationFixture();
const reorder = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  resetInvestmentOwnerFilter();
  query
    .reset()
    .withData([
      makeGroup({ id: "a" }),
      makeGroup({ archivedAt: "2026-12-01T00:00:00Z", id: "b" }),
      makeGroup({ id: "c" }),
    ]);
  update.reset();
  reorder.reset();
  jest.mocked(useOwners).mockReturnValue({ data: [personal, family] } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "reorder"
        ? reorder.build()
        : update.build()) as never);
});

describe("useMatrixViewModel", () => {
  it("SHOULD ask for an owner WHILE the filter is All with several owners, then list the active groups", () => {
    const { result } = renderHook(() => useMatrixViewModel());

    expect(result.current.needsOwner).toBe(true);

    act(() => result.current.onOwnerFilterChange("user-id"));

    expect(result.current.ownerId).toBe("user-id");
    expect(result.current.groups.map((group) => group.id)).toEqual(["a", "c"]);
    expect(result.current.counts).toMatchObject({ all: 2, archived: 1 });
    expect(result.current.hasOtherOwners).toBe(true);
    expect(result.current.isEmpty).toBe(false);

    act(() => result.current.onClassFilterChange("ARCHIVED"));

    expect(result.current.groups.map((group) => group.id)).toEqual(["b"]);
  });

  it("SHOULD open the group modal for new, edit AND duplicate, the template AND the copy", () => {
    const { result } = renderHook(() => useMatrixViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));
    act(() => result.current.onNewGroup());
    act(() => result.current.onEdit("a"));
    act(() => result.current.onDuplicate("a"));
    act(() => result.current.onTemplate());
    act(() => result.current.onCopy());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_matrix_group",
      { ownerId: "user-id" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_matrix_group",
      { groupId: "a", ownerId: "user-id" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_matrix_group",
      { duplicateOf: "a", ownerId: "user-id" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_matrix_template",
      { ownerId: "user-id" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_matrix_copy",
      { ownerId: "user-id" },
    );
  });

  it("SHOULD archive, reactivate AND reorder, then refresh the investments", () => {
    const { rerender, result } = renderHook(() => useMatrixViewModel());

    act(() => result.current.onOwnerFilterChange("user-id"));
    act(() => result.current.onArchive("a"));
    act(() => result.current.onReactivate("b"));
    act(() => result.current.onMove("c", -1));

    expect(update.value.mutate).toHaveBeenCalledWith({
      archived: true,
      id: "a",
    });
    expect(update.value.mutate).toHaveBeenCalledWith({
      archived: false,
      id: "b",
    });
    expect(reorder.value.mutate).toHaveBeenCalledWith({
      ids: ["c", "a"],
      ownerId: "user-id",
    });

    update.withStatus("success");
    reorder.withStatus("success");
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
  });

  it("SHOULD use the only owner AND flag the empty, loading AND error states", () => {
    jest.mocked(useOwners).mockReturnValue({ data: [personal] } as never);

    const { result } = renderHook(() => useMatrixViewModel());

    expect(result.current.ownerId).toBe("user-id");
    expect(result.current.hasOtherOwners).toBe(false);

    query.reset().withData([]);
    expect(renderHook(() => useMatrixViewModel()).result.current.isEmpty).toBe(
      true,
    );

    query.reset();
    expect(
      renderHook(() => useMatrixViewModel()).result.current.isLoading,
    ).toBe(true);

    query.reset().withStatus("error");
    expect(renderHook(() => useMatrixViewModel()).result.current.isError).toBe(
      true,
    );
  });
});
