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
    setInvestmentContributionSettingsUseCase: {
      execute: jest.fn(),
      uniqueName: "settings",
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
      { assetClass: "BR_STOCK", maxAssetInClassBp: null, targetBp: 3500 },
      { assetClass: "BR_REIT", maxAssetInClassBp: null, targetBp: 3750 },
      { assetClass: "FOREIGN_STOCK", maxAssetInClassBp: null, targetBp: 1250 },
      { assetClass: "FIXED_INCOME", maxAssetInClassBp: null, targetBp: 1500 },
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

describe("limits (spec 170 FR 22)", () => {
  it("SHOULD start from the saved limits AND leave the others blank", () => {
    const base = makeAllocation();

    query.reset().withData(
      makeAllocation({
        classes: base.classes.map((item, index) =>
          index === 0 ? { ...item, maxAssetInClassBp: 2000 } : item,
        ),
        settings: { ...base.settings, maxAssetPortfolioBp: 1000 },
      }),
    );
    const { result } = setup();

    expect(result.current.portfolioText).toBe("10");
    expect(result.current.rows[0]).toMatchObject({
      maxBp: 2000,
      maxText: "20",
    });
    expect(result.current.rows[1]).toMatchObject({ maxBp: null, maxText: "" });
  });

  it("SHOULD send the class limits with the targets AND the portfolio limit with the settings", () => {
    const { result } = setup();

    act(() => result.current.onMaxChange("BR_STOCK", "12,5"));
    act(() => result.current.onPortfolioChange("10"));
    act(() => result.current.onSave());

    expect(mutation.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        targets: expect.arrayContaining([
          { assetClass: "BR_STOCK", maxAssetInClassBp: 1250, targetBp: 3500 },
        ]),
      }),
    );
    expect(mutation.value.mutate).toHaveBeenCalledWith({
      maxAssetPortfolioBp: 1000,
      maxAssets: 2,
      minBlockCents: 50000,
      ownerId: "user-id",
    });
  });

  it("SHOULD not touch the settings WHEN the portfolio limit did not change", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(mutation.value.mutate).toHaveBeenCalledTimes(1);
  });

  it("SHOULD clear a limit WHEN the field is emptied", () => {
    const base = makeAllocation();

    query.reset().withData(
      makeAllocation({
        settings: { ...base.settings, maxAssetPortfolioBp: 1000 },
      }),
    );
    const { result } = setup();

    act(() => result.current.onPortfolioChange(""));
    act(() => result.current.onSave());

    expect(mutation.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ maxAssetPortfolioBp: null }),
    );
  });

  it.each(["0", "101", "abc", "0,001"])(
    "SHOULD flag the limit %p as invalid AND block the save",
    (text) => {
      const { result } = setup();

      act(() => result.current.onMaxChange("BR_STOCK", text));

      expect(result.current.rows[0]?.maxInvalid).toBe(true);
      expect(result.current.hasInvalidLimit).toBe(true);
      expect(result.current.canSave).toBe(false);

      act(() => result.current.onPortfolioChange(text));
      expect(result.current.portfolioInvalid).toBe(true);
    },
  );

  it("SHOULD wait for the settings too before closing WHEN the portfolio limit was saved", () => {
    const { rerender, result } = setup();

    act(() => result.current.onPortfolioChange("10"));
    act(() => result.current.onSave());
    mutation.withStatus("success");
    rerender({});

    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});
