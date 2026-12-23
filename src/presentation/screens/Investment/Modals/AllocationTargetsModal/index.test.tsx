import { fireEvent, screen } from "@testing-library/react-native";

import { hasText } from "@tests";

import allocationTestIds from "@screens/Investment/Allocation/testIds";

import { setup } from "./mocks/index.mocks";

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD render the classes, the sum AND save", () => {
  const { vm } = setup();

  fireEvent.changeText(
    screen.getByTestId(allocationTestIds.targetsInput("BR_STOCK")),
    "90",
  );
  fireEvent.press(screen.getByTestId(allocationTestIds.targetsSave));

  expect(hasText("investment.allocation.targets.title")).toBe(true);
  expect(hasText("investment.allocation.targets.sumOk")).toBe(true);
  expect(screen.getByTestId(allocationTestIds.targetsSum)).toBeOnTheScreen();
  expect(vm.onChange).toHaveBeenCalledWith("BR_STOCK", "90");
  expect(vm.onSave).toHaveBeenCalledTimes(1);
});

it("SHOULD say what is missing OR over WHEN the sum is not 100%", () => {
  setup({ missingBp: 500, sumBp: 9500 });
  expect(
    screen.getByText(/investment.allocation.targets.missing/),
  ).toBeOnTheScreen();

  setup({ missingBp: -500, sumBp: 10500 });
  expect(
    screen.getByText(/investment.allocation.targets.over/),
  ).toBeOnTheScreen();
});

it("SHOULD show the failure, the loading AND the not found states", () => {
  setup({ failure: { key: "investment.errors.archived" } });
  expect(hasText("investment.errors.archived")).toBe(true);

  setup({ isLoading: true });
  expect(
    screen.queryAllByTestId(allocationTestIds.targetsInput("BR_STOCK")).length,
  ).toBe(0);

  const { vm } = setup({ isNotFound: true });
  fireEvent.press(screen.getAllByText("investment.form.close")[0] as never);
  expect(vm.onClose).toBeDefined();
});

it("SHOULD edit the portfolio limit AND the limit of a class (spec 170)", () => {
  const { vm } = setup();

  fireEvent.changeText(
    screen.getByTestId(allocationTestIds.maxPortfolioInput),
    "12",
  );
  fireEvent.changeText(
    screen.getByTestId(allocationTestIds.maxInClassInput("BR_STOCK")),
    "25",
  );

  expect(vm.onPortfolioChange).toHaveBeenCalledWith("12");
  expect(vm.onMaxChange).toHaveBeenCalledWith("BR_STOCK", "25");
  expect(hasText("investment.allocation.limitsHelp")).toBe(true);
});

it("SHOULD show the limit errors", () => {
  setup({
    portfolioInvalid: true,
    rows: [
      {
        assetClass: "BR_STOCK" as never,
        bp: 10000,
        currentBp: 3800,
        invalid: false,
        maxBp: Number.NaN,
        maxInvalid: true,
        maxText: "abc",
        text: "100",
      },
    ],
  });

  expect(
    screen.getAllByText("investment.allocation.limitInvalid"),
  ).toHaveLength(2);
});
