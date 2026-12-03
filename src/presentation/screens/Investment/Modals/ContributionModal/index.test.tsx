import { fireEvent, screen } from "@testing-library/react-native";

import { hasText } from "@tests";

import allocationTestIds from "@screens/Investment/Allocation/testIds";

import { setup } from "./mocks/index.mocks";

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD render the blocks, the after table AND record a purchase", () => {
  const { vm } = setup();

  fireEvent.press(screen.getByTestId(allocationTestIds.blockRecord(0)));
  fireEvent.changeText(
    screen.getByTestId(allocationTestIds.simulatorAmount),
    "500000",
  );
  fireEvent.changeText(
    screen.getByTestId(allocationTestIds.simulatorMinBlock),
    "70000",
  );

  expect(screen.getByTestId(allocationTestIds.block(1))).toBeOnTheScreen();
  expect(
    screen.getByTestId(allocationTestIds.afterRow("BR_REIT")),
  ).toBeOnTheScreen();
  expect(vm.onRecord).toHaveBeenCalledWith(vm.blocks[0]);
  expect(vm.onAmountChange).toHaveBeenCalledWith(500000);
  expect(vm.onMinBlockChange).toHaveBeenCalledWith(70000);
  expect(hasText("investment.allocation.simulator.title")).toBe(true);
});

it("SHOULD offer the shortcuts of a class block", () => {
  const { vm } = setup({
    blocks: [
      {
        amountCents: 1000000,
        assetClass: "FIXED_INCOME" as never,
        kind: "CLASS",
        reason: { classCurrentBp: 0, classTargetBp: 1500 },
      },
    ],
  });

  fireEvent.press(screen.getByTestId(allocationTestIds.blockNewTitle(0)));
  fireEvent.press(screen.getByTestId(allocationTestIds.blockExisting(0)));

  expect(vm.onNewTitle).toHaveBeenCalledWith("FIXED_INCOME");
  expect(vm.onExisting).toHaveBeenCalledTimes(1);
});

it("SHOULD show the notices, the stale banner, the empty AND the unavailable states", () => {
  setup({
    notices: [
      { assetClass: "BR_STOCK" as never, code: "CLASS_WITHOUT_ELIGIBLE_ASSET" },
      { code: "NO_ELIGIBLE_TARGET" },
    ],
    stale: true,
  });
  expect(
    screen.getByText(/investment.allocation.notice.classWithoutAsset/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/investment.allocation.notice.noEligible/),
  ).toBeOnTheScreen();
  expect(hasText("investment.allocation.stale")).toBe(true);

  setup({ blocks: [] });
  expect(screen.getByTestId(allocationTestIds.noBlocks)).toBeOnTheScreen();

  setup({ isUnavailable: true });
  expect(hasText("investment.allocation.simulator.unavailable")).toBe(true);
});

it("SHOULD hide the old blocks WHILE calculating", () => {
  setup({ isCalculating: true });

  expect(screen.queryByTestId(allocationTestIds.block(0))).toBeNull();
  expect(
    screen.queryByTestId(allocationTestIds.afterRow("BR_REIT")),
  ).toBeNull();
});

it("SHOULD show the loading AND the not found states", () => {
  setup({ isLoading: true });
  setup({ isNotFound: true });
  fireEvent.press(screen.getAllByText("investment.form.close")[0] as never);
});
