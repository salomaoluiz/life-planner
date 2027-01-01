import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import GoalModal from "./";
import { GoalVM, useGoalViewModel } from "./hooks";

jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

function setup(overrides: Partial<GoalVM> = {}) {
  const vm = {
    canRemove: true,
    counter: "10/80",
    formError: undefined,
    isSaving: false,
    months: [{ earned: "1,380", label: "October 2026", month: "2026-10" }],
    onCancel: jest.fn(),
    onPointsChange: jest.fn(),
    onRemove: jest.fn(),
    onRewardChange: jest.fn(),
    onSubmit: jest.fn(),
    pointsError: undefined,
    rewardError: undefined,
    values: { points: "1500", reward: "Dinner out" },
    ...overrides,
  } as unknown as GoalVM;

  jest.mocked(useGoalViewModel).mockReturnValue(vm);
  render(<GoalModal />);

  return vm;
}

it("SHOULD edit the goal, save AND remove it", () => {
  const vm = setup();

  fireEvent.changeText(
    screen.getByTestId("routines.points.goalModal.points"),
    "2000",
  );
  fireEvent.changeText(
    screen.getByTestId("routines.points.goalModal.reward"),
    "Trip",
  );
  fireEvent.press(screen.getByTestId("routines.points.goalModal.save"));
  fireEvent.press(screen.getByTestId("routines.points.goalModal.remove"));

  expect(vm.onPointsChange).toHaveBeenCalledWith("2000");
  expect(vm.onRewardChange).toHaveBeenCalledWith("Trip");
  expect(vm.onSubmit).toHaveBeenCalled();
  expect(vm.onRemove).toHaveBeenCalled();
});

it("SHOULD hide the removal WHEN there is no goal AND say there is no closed month", () => {
  setup({ canRemove: false, months: [] });

  expect(screen.queryByTestId("routines.points.goalModal.remove")).toBeNull();
  expect(
    screen.getByText("routines.points.goalModal.monthsEmpty"),
  ).toBeOnTheScreen();
});
