import { act, renderHook } from "@tests";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";
import { resetInvestmentOwnerFilter } from "@screens/Investment/hooks/useInvestmentOwnerFilter";

import useAllocationViewModel from "./useAllocationViewModel";

jest.mock("@presentation/hooks/useOwners");

const owners = [
  new OwnerDTO({ id: "user-id", name: "Alice Test", type: OwnerType.USER }),
  new OwnerDTO({ id: "family-1", name: "Test Family", type: OwnerType.FAMILY }),
  new OwnerDTO({
    archived: true,
    id: "family-2",
    name: "Old Family",
    type: OwnerType.FAMILY,
  }),
];

beforeEach(() => {
  resetInvestmentOwnerFilter();
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
});

it("SHOULD list every active owner WHILE the filter is All", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  expect(result.current.ownerFilter).toBe("ALL");
  expect(result.current.ownerIds).toEqual(["user-id", "family-1"]);
  expect(result.current.showOwnerTitle).toBe(true);
});

it("SHOULD narrow to one owner AND drop the owner titles", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  act(() => result.current.onOwnerFilterChange("family-1"));

  expect(result.current.ownerIds).toEqual(["family-1"]);
  expect(result.current.showOwnerTitle).toBe(false);
});

it("SHOULD fall back to All for an owner that is gone", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  act(() => result.current.onOwnerFilterChange("stranger"));

  expect(result.current.ownerFilter).toBe("ALL");
});
