import { fireEvent, render, screen } from "@tests";

import { GenericError } from "@domain/entities/errors";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { InvestmentAllocation } from "@domain/entities/investment/InvestmentEntities";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import * as theme from "@presentation/theme";

import InvestmentAllocationScreen from "./";
import {
  AllocationVM,
  OwnerAllocationVM,
  useAllocationViewModel,
  useOwnerAllocationViewModel,
} from "./hooks";
import { makeAllocation } from "./mocks/fixtures";
import allocationTestIds from "./testIds";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function makeVm(overrides: Partial<OwnerAllocationVM> = {}): OwnerAllocationVM {
  const data = makeAllocation();
  const query = new UseQueryFixture<InvestmentAllocation>()
    .withData(data)
    .build();

  return {
    allocation: query,
    amountCents: 0,
    amountError: false,
    assets: data.assets
      .filter((asset) => asset.assetClass === InvestmentAssetClass.BR_REIT)
      .map((asset) => ({ ...asset })),
    classesWithAssets: [
      InvestmentAssetClass.BR_REIT,
      InvestmentAssetClass.FOREIGN_STOCK,
    ],
    classRows: data.classes.map((item) => ({
      assetClass: item.assetClass,
      bar: (item.currentBp ?? 0) / 10000,
      currentBp: item.currentBp,
      gapCents: item.gapCents,
      mark: (item.targetBp ?? 0) / 10000,
      status: item.status,
      targetBp: item.targetBp,
      valueCents: item.valueCents,
    })),
    furthest: [
      { assetClass: InvestmentAssetClass.BR_REIT, differenceBp: -600 },
    ],
    hasTargets: true,
    isEmpty: false,
    onAmountChange: jest.fn(),
    onClassSelect: jest.fn(),
    onEditTargets: jest.fn(),
    onRetry: jest.fn(),
    onScoreChange: jest.fn(),
    onScoreCommit: jest.fn(),
    onSeeRecommendation: jest.fn(),
    readOnlyScope: {
      guard: jest.fn(),
      notifyReadOnly: jest.fn(),
      onToastHide: jest.fn(),
      readOnly: false,
      toastVisible: false,
    },
    selectedClass: InvestmentAssetClass.BR_REIT,
    ...overrides,
  } as OwnerAllocationVM;
}

function setup(
  overrides: Partial<OwnerAllocationVM> = {},
  filter: Partial<AllocationVM> = {},
) {
  const vm = makeVm(overrides);
  jest.mocked(useOwnerAllocationViewModel).mockReturnValue(vm);
  jest.mocked(useAllocationViewModel).mockReturnValue({
    onOwnerFilterChange: jest.fn(),
    ownerChoices: [],
    ownerFilter: "user-id",
    ownerIds: ["user-id"],
    showOwnerTitle: false,
    ...filter,
  });

  return { vm, ...render(<InvestmentAllocationScreen />) };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

it("SHOULD show the classes, the outside line, the scores AND the simulator", () => {
  const { vm } = setup();

  expect(
    screen.getByTestId(allocationTestIds.classRow("BR_REIT")),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(allocationTestIds.classRow("PRIVATE")),
  ).toBeOnTheScreen();
  expect(screen.getByTestId(allocationTestIds.furthest)).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(allocationTestIds.editTargets));
  fireEvent.press(screen.getByTestId(allocationTestIds.seeRecommendation));
  fireEvent.changeText(screen.getByTestId(allocationTestIds.amount), "1000000");
  fireEvent.press(
    screen.getByTestId(allocationTestIds.assetScoreIncrease("asset-xplg")),
  );
  fireEvent.press(
    screen.getByTestId(allocationTestIds.assetScoreDecrease("asset-xplg")),
  );

  expect(vm.onEditTargets).toHaveBeenCalledTimes(1);
  expect(vm.onSeeRecommendation).toHaveBeenCalledTimes(1);
  expect(vm.onAmountChange).toHaveBeenCalledWith(1000000);
  expect(vm.onScoreCommit).toHaveBeenCalledWith("asset-xplg", 10);
  expect(vm.onScoreCommit).toHaveBeenCalledWith("asset-xplg", 8);
});

it("SHOULD mark an asset with score 0 as not receiving money", () => {
  const data = makeAllocation();
  setup({
    assets: data.assets
      .filter((asset) => asset.assetId === "asset-xplg")
      .map((asset) => ({ ...asset, score: 0 })),
  });

  expect(
    screen.getByTestId(allocationTestIds.assetNoInvest("asset-xplg")),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(allocationTestIds.assetScoreDecrease("asset-xplg")),
  ).toBeDisabled();
});

it("SHOULD show one allocation per owner WITH its title WHILE All is selected", () => {
  setup(
    {},
    {
      ownerChoices: [
        { labelKey: "x" as never, value: "user-id" },
        { labelKey: "y" as never, value: "family-1" },
      ],
      ownerFilter: "ALL",
      ownerIds: ["user-id", "family-1"],
      showOwnerTitle: true,
    },
  );

  expect(
    screen.getByTestId(allocationTestIds.ownerTitle("user-id")),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(allocationTestIds.ownerTitle("family-1")),
  ).toBeOnTheScreen();
  expect(screen.getAllByTestId(allocationTestIds.editTargets)).toHaveLength(2);
});

it("SHOULD ask for an owner WHEN there is none", () => {
  setup({}, { ownerIds: [] });

  expect(screen.getByTestId(allocationTestIds.pickOwner)).toBeOnTheScreen();
});

it("SHOULD offer to set targets WHEN there are none", () => {
  const { vm } = setup({ hasTargets: false, isEmpty: false });

  fireEvent.press(screen.getByText("investment.allocation.empty.action"));

  expect(screen.getByTestId(allocationTestIds.empty)).toBeOnTheScreen();
  expect(vm.onEditTargets).toHaveBeenCalledTimes(1);
});

it("SHOULD show the stale quotes banner AND the error with a retry", () => {
  const stale = makeAllocation({ quotes: { asOf: null, stale: true } });
  setup({
    allocation: new UseQueryFixture<InvestmentAllocation>()
      .withData(stale)
      .build(),
  });
  expect(screen.getByTestId(allocationTestIds.staleQuotes)).toBeOnTheScreen();
});

it("SHOULD show the error state AND retry", () => {
  const failed = new UseQueryFixture<InvestmentAllocation>()
    .withError(new GenericError())
    .withStatus("error")
    .build();
  const { vm } = setup({ allocation: failed });

  fireEvent.press(screen.getByText("investment.allocation.retry"));

  expect(vm.onRetry).toHaveBeenCalledTimes(1);
});
