import { fireEvent, screen } from "@testing-library/react-native";

import { hasText } from "@tests";

import { InvestmentIncomeStatus } from "@domain/entities/investment/enums";
import * as theme from "@presentation/theme";
import { makeIncome } from "@screens/Investment/mocks/fixtures";
import investmentTestIds from "@screens/Investment/testIds";

import { setup } from "./mocks/index.mocks";
import MonthIncomeUIModel from "./models/MonthIncomeUIModel";

const ids = investmentTestIds.monthIncome;

beforeEach(() => {
  jest.clearAllMocks();
});

describe.each([["compact"], ["expanded"]])("%s layout", (breakpoint) => {
  beforeEach(() => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue(breakpoint as never);
  });

  it("SHOULD show the totals AND the three groups with their counts", () => {
    setup();

    expect(screen.getByTestId(ids.modal)).toBeOnTheScreen();
    expect(hasText('investment.monthIncome.title {"month":"December"}')).toBe(
      true,
    );
    expect(
      screen.getByText(
        'home.investments.incomeSplit {"planned":"R$350.00","received":"R$120.00"}',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(ids.late)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.toReceive)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.received)).toBeOnTheScreen();
    expect(hasText("investment.monthIncome.late · 1")).toBe(true);
    expect(hasText("investment.monthIncome.recurring")).toBe(true);
  });

  it("SHOULD confirm only planned rows AND open the income from the row", () => {
    const { vm } = setup();

    expect(screen.queryByTestId(ids.confirm("done-1"))).toBeNull();
    fireEvent.press(screen.getByTestId(ids.confirm("late-1")));
    fireEvent.press(screen.getByText("ITSA4"));

    expect(vm.onConfirm).toHaveBeenCalledWith("late-1");
    expect(vm.onRowPress).toHaveBeenCalledWith("asset-2", "soon-1");
  });

  it("SHOULD hide the groups without rows", () => {
    setup({
      model: new MonthIncomeUIModel(
        [
          makeIncome({
            id: "done-1",
            status: InvestmentIncomeStatus.RECEIVED,
          }),
        ],
        [],
        "2026-12-10",
        "en-US",
      ),
    });

    expect(screen.queryByTestId(ids.late)).toBeNull();
    expect(screen.queryByTestId(ids.toReceive)).toBeNull();
    expect(screen.getByTestId(ids.received)).toBeOnTheScreen();
  });

  it("SHOULD show the empty state WHEN the month has no income", () => {
    setup({ model: new MonthIncomeUIModel([], [], "2026-12-10", "en-US") });

    expect(screen.getByTestId(ids.empty)).toBeOnTheScreen();
    expect(screen.queryByTestId(ids.late)).toBeNull();
  });

  it("SHOULD show the failure with a retry", () => {
    const { vm } = setup({ isError: true, model: undefined });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(vm.onRetry).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show no groups WHILE loading", () => {
    setup({ isLoading: true, model: undefined });

    expect(screen.queryByTestId(ids.late)).toBeNull();
    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });

  it("SHOULD open the investments from the footer link", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByText("investment.monthIncome.openInvestments"));

    expect(vm.onOpenInvestments).toHaveBeenCalledTimes(1);
  });
});
