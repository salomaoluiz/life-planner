import { fireEvent, render, screen } from "@tests";

import MoveToFamilyModal from "./";
import { MoveToFamilyVM, useMoveToFamilyViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MoveToFamilyVM> = {}) {
  const vm = {
    commentCount: 0,
    errorKey: undefined,
    families: [
      { id: "f-1", name: "Family One" },
      { id: "f-2", name: "Family Two" },
    ],
    hasStockLinks: false,
    isSaving: false,
    onClose: jest.fn(),
    onConfirm: jest.fn(),
    onFamilyChange: jest.fn(),
    routineName: "Workout",
    selected: "f-1",
    ...overrides,
  } as unknown as MoveToFamilyVM;

  jest.mocked(useMoveToFamilyViewModel).mockReturnValue(vm);
  render(<MoveToFamilyModal />);

  return vm;
}

it("SHOULD list the families AND move to the chosen one", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.move.family.f-2"));
  fireEvent.press(screen.getByTestId("routines.move.confirm"));

  expect(screen.getByText("routines.move.title")).toBeOnTheScreen();
  expect(vm.onFamilyChange).toHaveBeenCalledWith("f-2");
  expect(vm.onConfirm).toHaveBeenCalled();
});

it("SHOULD show the message of a refusal", () => {
  setup({ errorKey: "routines.errors.ROUTINE_LIMIT" });

  expect(screen.getByText("routines.errors.ROUTINE_LIMIT")).toBeOnTheScreen();
});

it("SHOULD say the stock items are matched by name only WHEN a task takes items out of the stock (spec 186)", () => {
  setup({ hasStockLinks: true });

  expect(screen.getByTestId("routines.move.stockNote")).toHaveTextContent(
    "routines.move.stockNote",
  );
});

it("SHOULD NOT show the stock note WHEN no task has links", () => {
  setup();

  expect(screen.queryByTestId("routines.move.stockNote")).toBeNull();
});

it("SHOULD say the personal comments become visible to the family only WHEN there are some (spec 190)", () => {
  setup({ commentCount: 4 });

  expect(screen.getByTestId("routines.move.commentsVisible")).toBeOnTheScreen();
  screen.unmount();

  setup({ commentCount: 0 });

  expect(screen.queryByTestId("routines.move.commentsVisible")).toBeNull();
});
