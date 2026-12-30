import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import SwapRequestModal from "./";
import { SwapRequestVM, useSwapRequestViewModel } from "./hooks";

jest.mock("./hooks");

const row = {
  dueDate: "2026-12-26",
  routineId: "r-1",
  routineName: "Kitchen",
  taskId: "t-2",
  taskName: "Trash",
  time: { kind: "ANY" },
  weight: 3,
};

function setup(overrides: Partial<SwapRequestVM> = {}) {
  const vm = {
    canSend: true,
    counter: "0/200",
    errorKey: undefined,
    expires: "Expires today 20:00",
    isSending: false,
    kind: "SWAP",
    message: "",
    onCancel: jest.fn(),
    onKindChange: jest.fn(),
    onMessageChange: jest.fn(),
    onOptionPick: jest.fn(),
    onSend: jest.fn(),
    onTargetPick: jest.fn(),
    optionRows: [
      {
        key: "t-2.2026-12-26",
        row,
        selected: false,
        subtitle: "Sat 26 · any time",
        trailing: "3 points",
      },
    ],
    optionsError: false,
    optionsLoading: false,
    pickEmpty: "Nothing to take",
    pickHint: "Pick one",
    pickLabel: "Pick one of Marina",
    sendLabel: "Send swap",
    showOptions: true,
    subtitle: "Kitchen · Dishes",
    summaryLines: ["• Marina takes Dishes"],
    summaryTitle: "If Marina accepts",
    targetHint: "A swap needs a person",
    targetId: "u-2",
    targets: [
      { disabled: true, id: "__family__", label: "Whole family" },
      { disabled: false, id: "u-2", label: "Marina", photoUrl: "p" },
    ],
    title: "Propose a swap",
    ...overrides,
  } as unknown as SwapRequestVM;

  jest.mocked(useSwapRequestViewModel).mockReturnValue(vm);
  render(<SwapRequestModal />);

  return vm;
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

it("SHOULD pick the kind, the person, an occurrence AND a note, then send", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.swapModal.kind.PASS"));
  fireEvent.press(screen.getByTestId("routines.swapModal.target.u-2"));
  fireEvent.press(
    screen.getByTestId("routines.swapModal.option.t-2.2026-12-26"),
  );
  fireEvent.changeText(screen.getByTestId("routines.swapModal.note"), "Please");
  fireEvent.press(screen.getByTestId("routines.swapModal.send"));
  fireEvent.press(screen.getByTestId("routines.swapModal.cancel"));

  expect(vm.onKindChange).toHaveBeenCalledWith("PASS");
  expect(vm.onTargetPick).toHaveBeenCalledWith("u-2");
  expect(vm.onOptionPick).toHaveBeenCalledWith(row);
  expect(vm.onMessageChange).toHaveBeenCalledWith("Please");
  expect(vm.onSend).toHaveBeenCalledTimes(1);
  expect(vm.onCancel).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Kitchen · Dishes")).toBeOnTheScreen();
});

it("SHOULD show the loading, error AND refusal lines of the options", () => {
  setup({
    errorKey: "routines.swap.error.notOpen",
    optionRows: [],
    optionsError: true,
    optionsLoading: true,
  });

  expect(screen.getAllByTestId("routines.swapModal.error")).toHaveLength(2);
  expect(screen.queryByTestId("routines.swapModal.empty")).toBeNull();
});

it("SHOULD say there is nothing to swap WHEN the person has no occurrence", () => {
  setup({ optionRows: [] });

  expect(screen.getByTestId("routines.swapModal.empty")).toBeOnTheScreen();
});

it("SHOULD hide the options for a pass", () => {
  setup({ kind: "PASS", showOptions: false });

  expect(screen.queryByTestId("routines.swapModal.options")).toBeNull();
});

it("SHOULD stack the sheet WITHOUT the cancel button on a compact width", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
  setup();

  expect(screen.queryByTestId("routines.swapModal.cancel")).toBeNull();
  expect(screen.getByTestId("routines.swapModal.send")).toBeOnTheScreen();
});
