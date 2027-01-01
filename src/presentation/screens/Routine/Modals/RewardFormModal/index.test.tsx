import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import RewardFormModal from "./";
import { RewardFormVM, useRewardFormViewModel } from "./hooks";

jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

function setup(overrides: Partial<RewardFormVM> = {}) {
  const vm = {
    archiveLabel: "Archive reward",
    canArchive: false,
    canSubmit: true,
    descriptionCounter: "0/200",
    editing: false,
    estimate: "80 points are about 4 medium tasks",
    formError: undefined,
    isSaving: false,
    nameError: undefined,
    onArchive: jest.fn(),
    onCancel: jest.fn(),
    onDescriptionChange: jest.fn(),
    onNameChange: jest.fn(),
    onPointsChange: jest.fn(),
    onSubmit: jest.fn(),
    pointsError: undefined,
    scale: [{ label: "Medium", points: "20 pts", weight: "3" }],
    values: { description: "", name: "", points: "" },
    ...overrides,
  } as unknown as RewardFormVM;

  jest.mocked(useRewardFormViewModel).mockReturnValue(vm);
  render(<RewardFormModal />);

  return vm;
}

it("SHOULD fill the fields, show the scale AND save", () => {
  const vm = setup();

  fireEvent.changeText(
    screen.getByTestId("routines.points.rewardModal.name"),
    "Movie",
  );
  fireEvent.changeText(
    screen.getByTestId("routines.points.rewardModal.points"),
    "30",
  );
  fireEvent.changeText(
    screen.getByTestId("routines.points.rewardModal.description"),
    "Friday",
  );
  fireEvent.press(screen.getByTestId("routines.points.rewardModal.save"));

  expect(vm.onNameChange).toHaveBeenCalledWith("Movie");
  expect(vm.onPointsChange).toHaveBeenCalledWith("30");
  expect(vm.onDescriptionChange).toHaveBeenCalledWith("Friday");
  expect(vm.onSubmit).toHaveBeenCalled();
  expect(
    screen.getByText("80 points are about 4 medium tasks"),
  ).toBeOnTheScreen();
});

it("SHOULD offer to archive WHEN editing AND show the field errors", () => {
  const vm = setup({
    canArchive: true,
    editing: true,
    nameError: "Enter a name.",
  });

  fireEvent.press(screen.getByTestId("routines.points.rewardModal.archive"));

  expect(vm.onArchive).toHaveBeenCalled();
  expect(screen.getByText("Enter a name.")).toBeOnTheScreen();
});
