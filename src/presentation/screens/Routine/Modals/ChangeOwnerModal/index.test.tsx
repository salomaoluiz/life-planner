import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import ChangeOwnerModal from "./";
import { ChangeOwnerVM, useChangeOwnerViewModel } from "./hooks";

jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

function setup(overrides: Partial<ChangeOwnerVM> = {}) {
  const vm = {
    canSubmit: true,
    counter: "0/200",
    errorKey: undefined,
    isSaving: false,
    lines: ["• Only Fri 25 changes", "• Nobody has to accept"],
    members: [
      {
        isCurrent: true,
        load: undefined,
        name: "You",
        photoUrl: undefined,
        selected: false,
        sub: "By rotation",
        userId: "u-1",
      },
      {
        isCurrent: false,
        load: "4 to 6 points",
        name: "Marina",
        photoUrl: undefined,
        selected: true,
        sub: undefined,
        userId: "u-2",
      },
    ],
    onCancel: jest.fn(),
    onPick: jest.fn(),
    onReasonChange: jest.fn(),
    onSubmit: jest.fn(),
    reason: "",
    submitLabel: "Give to Marina",
    subtitle: "Kitchen · Dishes",
    ...overrides,
  } as unknown as ChangeOwnerVM;

  jest.mocked(useChangeOwnerViewModel).mockReturnValue(vm);
  render(<ChangeOwnerModal />);

  return vm;
}

it("SHOULD list the members, pick one, write a reason AND submit", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.changeOwner.member.u-1"));
  fireEvent.changeText(
    screen.getByTestId("routines.changeOwner.reason"),
    "Trip",
  );
  fireEvent.press(screen.getByTestId("routines.changeOwner.submit"));

  expect(screen.getByText("Marina")).toBeOnTheScreen();
  expect(screen.getByText("Kitchen · Dishes")).toBeOnTheScreen();
  expect(vm.onPick).toHaveBeenCalledWith("u-1");
  expect(vm.onReasonChange).toHaveBeenCalledWith("Trip");
  expect(vm.onSubmit).toHaveBeenCalledTimes(1);
});

it("SHOULD cancel AND show the refusal", () => {
  const vm = setup({ errorKey: "routines.swap.error.notOpen" });

  fireEvent.press(screen.getByTestId("routines.changeOwner.cancel"));

  expect(vm.onCancel).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("routines.changeOwner.error")).toBeOnTheScreen();
});

it("SHOULD stack the sheet WITHOUT the cancel button AND the hint on a compact width", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
  setup();

  expect(screen.queryByTestId("routines.changeOwner.cancel")).toBeNull();
  expect(screen.getByTestId("routines.changeOwner.submit")).toBeOnTheScreen();
});
