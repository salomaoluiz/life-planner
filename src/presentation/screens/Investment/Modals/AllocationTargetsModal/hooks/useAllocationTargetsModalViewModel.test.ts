import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { makeAllocation } from "@screens/Investment/Allocation/mocks/fixtures";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";

import useAllocationTargetsModalViewModel from "./useAllocationTargetsModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAllocationUseCase: { execute: jest.fn(), uniqueName: "get" },
    setInvestmentAllocationTargetsUseCase: {
      execute: jest.fn(),
      uniqueName: "set",
    },
  },
}));

const query = new UseQueryFixture<InvestmentAllocation>();
const mutation = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset().withData(makeAllocation());
  mutation.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ ownerId: "user-id" });
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation((() => mutation.build()) as never);
});

function setup() {
  return renderHook(() => useAllocationTargetsModalViewModel());
}

it("SHOULD start from the saved targets with a valid 100% sum", () => {
  const { result } = setup();

  expect(result.current.rows.map((row) => [row.assetClass, row.text])).toEqual([
    ["BR_STOCK", "35"],
    ["BR_REIT", "30"],
    ["FOREIGN_STOCK", "20"],
    ["FIXED_INCOME", "15"],
    ["PRIVATE", ""],
  ]);
  expect(result.current.sumBp).toBe(10000);
  expect(result.current.canSave).toBe(true);
  expect(result.current.preview).toHaveLength(4);
});

it("SHOULD block the save WHILE the sum is not 100% AND say what is missing", () => {
  const { result } = setup();

  act(() => result.current.onChange("FIXED_INCOME", "10"));

  expect(result.current.sumBp).toBe(9500);
  expect(result.current.missingBp).toBe(500);
  expect(result.current.canSave).toBe(false);
  act(() => result.current.onSave());
  expect(mutation.value.mutate).not.toHaveBeenCalled();
});

it("SHOULD flag an invalid percent AND block the save", () => {
  const { result } = setup();

  act(() => result.current.onChange("BR_STOCK", "abc"));

  expect(result.current.hasInvalid).toBe(true);
  expect(result.current.rows[0]?.invalid).toBe(true);
  expect(result.current.canSave).toBe(false);
});

it("SHOULD save the classes with a target, leaving blanks out", () => {
  const { result } = setup();

  act(() => result.current.onChange("PRIVATE", "0"));
  act(() => result.current.onChange("PRIVATE", ""));
  act(() => result.current.onChange("FOREIGN_STOCK", "12,5"));
  act(() => result.current.onChange("BR_REIT", "37,5"));
  act(() => result.current.onSave());

  expect(mutation.value.mutate).toHaveBeenCalledWith({
    ownerId: "user-id",
    targets: [
      { assetClass: "BR_STOCK", targetBp: 3500 },
      { assetClass: "BR_REIT", targetBp: 3750 },
      { assetClass: "FOREIGN_STOCK", targetBp: 1250 },
      { assetClass: "FIXED_INCOME", targetBp: 1500 },
    ],
  });
});

it("SHOULD allow clearing every target", () => {
  const { result } = setup();

  ["BR_STOCK", "BR_REIT", "FOREIGN_STOCK", "FIXED_INCOME"].forEach(
    (assetClass) => act(() => result.current.onChange(assetClass, "")),
  );

  expect(result.current.canSave).toBe(true);
  act(() => result.current.onSave());
  expect(mutation.value.mutate).toHaveBeenCalledWith({
    ownerId: "user-id",
    targets: [],
  });
});

it("SHOULD refresh AND close WHEN saved", () => {
  mutation.withStatus("success");
  setup();

  expect(invalidateInvestments).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD report loading AND not found", () => {
  query.reset().withIsFetching(true);
  expect(setup().result.current.isLoading).toBe(true);

  query.reset().withError();
  expect(setup().result.current.isNotFound).toBe(true);
});
