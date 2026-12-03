import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import {
  InvestmentAllocation,
  InvestmentContribution,
} from "@domain/entities/investment/InvestmentEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import {
  makeAllocation,
  makeContribution,
} from "@screens/Investment/Allocation/mocks/fixtures";

import useContributionModalViewModel from "./useContributionModalViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAllocationUseCase: { execute: jest.fn(), uniqueName: "get" },
    setInvestmentContributionSettingsUseCase: {
      execute: jest.fn(),
      uniqueName: "settings",
    },
    simulateInvestmentContributionUseCase: {
      execute: jest.fn(),
      uniqueName: "simulate",
    },
  },
}));

const allocation = new UseQueryFixture<InvestmentAllocation>();
const simulation = new UseQueryFixture<InvestmentContribution>();
const mutation = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  allocation.reset().withData(makeAllocation());
  simulation.reset().withData(makeContribution());
  mutation.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ amountCents: "1000000", ownerId: "user-id" });
  jest
    .mocked(useQuery)
    .mockImplementation(((options: { cacheKey: string[] }) =>
      options.cacheKey[1] === "contribution"
        ? simulation.build()
        : allocation.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation((() => mutation.build()) as never);
});

afterEach(() => {
  jest.useRealTimers();
});

function setup() {
  return renderHook(() => useContributionModalViewModel());
}

it("SHOULD start from the amount of the screen AND the stored settings", () => {
  const { result } = setup();

  expect(result.current.amountCents).toBe(1000000);
  expect(result.current.max).toBe(2);
  expect(result.current.minBlockCents).toBe(50000);
  expect(result.current.blocks).toHaveLength(2);
  expect(result.current.after).toHaveLength(2);
  expect(result.current.hasAmount).toBe(true);
  expect(result.current.stale).toBe(false);
});

it("SHOULD remember the settings 400 ms after a change", () => {
  const { result } = setup();

  act(() => result.current.onMaxChange(3));
  expect(mutation.value.mutate).not.toHaveBeenCalled();
  act(() => {
    jest.advanceTimersByTime(400);
  });

  expect(result.current.max).toBe(3);
  expect(mutation.value.mutate).toHaveBeenCalledWith({
    maxAssets: 3,
    minBlockCents: 50000,
    ownerId: "user-id",
  });

  act(() => result.current.onMinBlockChange(70000));
  act(() => {
    jest.advanceTimersByTime(400);
  });
  expect(mutation.value.mutate).toHaveBeenLastCalledWith({
    maxAssets: 3,
    minBlockCents: 70000,
    ownerId: "user-id",
  });
});

it("SHOULD hold the typed amount WHILE the simulation is debounced", () => {
  const { result } = setup();

  act(() => result.current.onAmountChange(250000));

  expect(result.current.amountCents).toBe(250000);
  expect(result.current.hasAmount).toBe(true);
  act(() => result.current.onAmountChange(0));
  act(() => {
    jest.advanceTimersByTime(400);
  });
  expect(result.current.hasAmount).toBe(false);
});

it("SHOULD open the purchase with the price AND the quantity of an asset block", () => {
  const { result } = setup();

  act(() => result.current.onRecord(result.current.blocks[0] as never));
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "investment_operation",
    {
      assetId: "asset-xplg",
      quantity: "66.41366223",
      unitPrice: "105.40",
    },
  );

  act(() => result.current.onRecord(result.current.blocks[1] as never));
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith(
    "investment_operation",
    {
      assetId: "asset-qqq",
      quantity: "1.11112",
      unitPrice: "500.00",
    },
  );
});

it("SHOULD ignore a purchase of a class block AND offer the class shortcuts", () => {
  simulation.withData(
    makeContribution({
      blocks: [
        {
          amountCents: 1000000,
          assetClass: "FIXED_INCOME" as never,
          kind: "CLASS",
          reason: { classCurrentBp: 0, classTargetBp: 1500 },
        },
      ],
    }),
  );
  const { result } = setup();

  act(() => result.current.onRecord(result.current.blocks[0] as never));
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => result.current.onNewTitle("FIXED_INCOME" as never));
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith(
    "investment_fixed_income",
    {
      ownerId: "user-id",
    },
  );
  act(() => result.current.onNewTitle("PRIVATE" as never));
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith(
    "investment_asset",
    {
      ownerId: "user-id",
    },
  );
  act(() => result.current.onExisting());
  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith("/investments");
});

it("SHOULD flag the result as stale WHILE the typed values are not simulated yet", () => {
  const { result } = setup();

  expect(result.current.isCalculating).toBe(false);
  act(() => result.current.onAmountChange(250000));
  expect(result.current.isCalculating).toBe(true);
  act(() => {
    jest.advanceTimersByTime(400);
  });
  expect(result.current.isCalculating).toBe(false);
});

it("SHOULD report loading, not found AND an unavailable recommendation", () => {
  allocation.reset().withIsFetching(true);
  expect(setup().result.current.isLoading).toBe(true);

  allocation.reset().withError();
  expect(setup().result.current.isNotFound).toBe(true);

  allocation.reset().withData(makeAllocation());
  simulation.reset().withError();
  expect(setup().result.current.isUnavailable).toBe(true);
});
