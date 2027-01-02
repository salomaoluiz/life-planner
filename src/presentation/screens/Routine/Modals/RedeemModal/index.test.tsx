import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import RedeemModal from "./";
import { RedeemVM, useRedeemViewModel } from "./hooks";

jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

function setup(overrides: Partial<RedeemVM> = {}) {
  const vm = {
    canSubmit: true,
    counter: "0/200",
    description: "A whole night",
    errorText: undefined,
    explain: "Reserved until Ana confirms.",
    isSaving: false,
    lines: ["• Available: 220", "• Reward: −120", "• After: 100"],
    note: "",
    onCancel: jest.fn(),
    onNoteChange: jest.fn(),
    onSubmit: jest.fn(),
    rewardName: "Breakfast in bed",
    shortText: undefined,
    ...overrides,
  } as unknown as RedeemVM;

  jest.mocked(useRedeemViewModel).mockReturnValue(vm);
  render(<RedeemModal />);

  return vm;
}

it("SHOULD show the reward, the math AND ask for it", () => {
  const vm = setup();

  fireEvent.changeText(
    screen.getByTestId("routines.points.redeemModal.note"),
    "Friday",
  );
  fireEvent.press(screen.getByTestId("routines.points.redeemModal.confirm"));
  fireEvent.press(screen.getByTestId("routines.points.redeemModal.cancel"));

  expect(screen.getByText("Breakfast in bed")).toBeOnTheScreen();
  expect(screen.getByText("Reserved until Ana confirms.")).toBeOnTheScreen();
  expect(vm.onNoteChange).toHaveBeenCalledWith("Friday");
  expect(vm.onSubmit).toHaveBeenCalled();
  expect(vm.onCancel).toHaveBeenCalled();
});

it("SHOULD NOT ask WHEN it cannot be submitted AND show the error", () => {
  const vm = setup({ canSubmit: false, errorText: "Not enough points." });

  fireEvent.press(screen.getByTestId("routines.points.redeemModal.confirm"));

  expect(vm.onSubmit).not.toHaveBeenCalled();
  expect(
    screen.getByTestId("routines.points.redeemModal.error"),
  ).toBeOnTheScreen();
});

it("SHOULD stack the content as a sheet on the phone", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
  setup();

  expect(
    screen.getByTestId("routines.points.redeemModal.screen"),
  ).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.points.redeemModal.cancel")).toBeNull();
});
