import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { resetInvestmentOwnerFilter } from "@screens/Investment/hooks/useInvestmentOwnerFilter";

import { makeAllocation } from "../mocks/fixtures";
import useAllocationViewModel from "./useAllocationViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAllocationUseCase: { execute: jest.fn(), uniqueName: "get" },
    updateInvestmentAssetUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const owners = [
  new OwnerDTO({ id: "user-id", name: "Alice Test", type: OwnerType.USER }),
  new OwnerDTO({
    archived: true,
    id: "family-2",
    name: "Old Family",
    type: OwnerType.FAMILY,
  }),
];
const allocation = new UseQueryFixture<InvestmentAllocation>();
const mutation = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  resetInvestmentOwnerFilter();
  allocation.reset().withData(makeAllocation());
  mutation.reset();
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(useQuery).mockImplementation((() => allocation.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation((() => mutation.build()) as never);
});

afterEach(() => {
  jest.useRealTimers();
});

function pickOwner(result: {
  current: ReturnType<typeof useAllocationViewModel>;
}) {
  act(() => result.current.onOwnerFilterChange("user-id"));
}

it("SHOULD ask for an owner WHILE the filter is All", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  expect(result.current.needsOwner).toBe(true);
  pickOwner(result);
  expect(result.current.needsOwner).toBe(false);
});

it("SHOULD build the class rows, the furthest classes AND the class chips", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  pickOwner(result);

  expect(result.current.hasTargets).toBe(true);
  expect(result.current.isEmpty).toBe(false);
  expect(result.current.classRows).toHaveLength(5);
  expect(result.current.furthest.map((item) => item.assetClass)).toEqual([
    "BR_REIT",
    "FIXED_INCOME",
    "BR_STOCK",
  ]);
  expect(result.current.classesWithAssets).toEqual([
    "BR_REIT",
    "FOREIGN_STOCK",
  ]);
  expect(result.current.selectedClass).toBe("BR_REIT");
  expect(result.current.assets.map((asset) => asset.ticker)).toEqual([
    "XPLG11",
    "KNRI11",
  ]);

  act(() => result.current.onClassSelect("FOREIGN_STOCK" as never));
  expect(result.current.assets.map((asset) => asset.ticker)).toEqual(["QQQ"]);
});

it("SHOULD save a score 600 ms after the last tap AND refresh the investments", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  pickOwner(result);
  act(() => result.current.onScoreChange("asset-xplg", 7));
  act(() => result.current.onScoreChange("asset-xplg", 8));

  expect(result.current.assets[0]?.score).toBe(8);
  expect(mutation.value.mutate).not.toHaveBeenCalled();

  act(() => {
    jest.advanceTimersByTime(600);
  });

  expect(mutation.value.mutate).toHaveBeenCalledTimes(1);
  expect(mutation.value.mutate).toHaveBeenCalledWith({
    id: "asset-xplg",
    score: 8,
  });

  mutation.withStatus("success");
  const { rerender } = renderHook(() => useAllocationViewModel());
  rerender({});
  expect(invalidateInvestments).toHaveBeenCalled();
});

it("SHOULD save a score of 0 (do not invest) instead of dropping it", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  pickOwner(result);
  act(() => result.current.onScoreChange("asset-xplg", 0));
  expect(result.current.assets[0]?.score).toBe(0);
  act(() => {
    jest.advanceTimersByTime(600);
  });

  expect(mutation.value.mutate).toHaveBeenCalledWith({
    id: "asset-xplg",
    score: 0,
  });
});

it("SHOULD keep a score inside 0..10", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  pickOwner(result);
  act(() => result.current.onScoreChange("asset-xplg", 14));

  expect(result.current.assets[0]?.score).toBe(10);
});

it("SHOULD open the targets modal for the owner AND the simulator with the typed amount", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  pickOwner(result);
  act(() => result.current.onEditTargets());
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "investment_allocation_targets",
    {
      ownerId: "user-id",
    },
  );

  act(() => result.current.onSeeRecommendation());
  expect(result.current.amountError).toBe(true);
  expect(modalNavigation.openModal).toHaveBeenCalledTimes(1);

  act(() => result.current.onAmountChange("10.000,00"));
  expect(result.current.amountError).toBe(false);
  act(() => result.current.onSeeRecommendation());
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith(
    "investment_contribution",
    {
      amountCents: "1000000",
      ownerId: "user-id",
    },
  );
});

it("SHOULD guard the targets of an archived family AND flag the empty portfolio", () => {
  const { result } = renderHook(() => useAllocationViewModel());

  act(() => result.current.onOwnerFilterChange("family-2"));
  act(() => result.current.onEditTargets());

  expect(result.current.readOnlyScope.readOnly).toBe(true);
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  allocation.withData(makeAllocation({ assets: [], classes: [] }));
  const { result: empty } = renderHook(() => useAllocationViewModel());
  expect(empty.current.isEmpty).toBe(true);
});

it("SHOULD refetch on retry", async () => {
  const { result } = renderHook(() => useAllocationViewModel());

  await act(async () => result.current.onRetry());

  expect(allocation.value.refetch).toHaveBeenCalled();
});
