import { fireEvent, render, screen } from "@tests";

import TaskTurnsModal from "./";
import { TaskTurnsVM, useTaskTurnsViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<TaskTurnsVM> = {}) {
  const vm = {
    isEmpty: false,
    isLoading: false,
    menuFor: null,
    onAction: jest.fn(),
    onCancel: jest.fn(),
    onMenu: jest.fn(),
    rows: [
      {
        badge: "routines.swap.row.sent",
        date: "2026-12-25",
        items: ["change", "cancel"],
        label: "Fri 25 · any time",
        owner: "Ana's turn",
        requestId: "q-1",
      },
      {
        badge: "changed to Marina",
        date: "2026-12-26",
        items: [],
        label: "Sat 26 · any time",
        owner: "Marina's turn",
        requestId: undefined,
      },
      {
        badge: null,
        date: "2026-12-27",
        items: [],
        label: "Sun 27 · any time",
        owner: "Ana's turn",
        requestId: undefined,
      },
    ],
    subtitle: "Kitchen · Dishes",
    title: "Next 14 days",
    ...overrides,
  } as unknown as TaskTurnsVM;

  jest.mocked(useTaskTurnsViewModel).mockReturnValue(vm);
  render(<TaskTurnsModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the dates WITH badges, open a menu AND run an action", () => {
  const vm = setup({ menuFor: "2026-12-25" });

  fireEvent.press(screen.getByTestId("routines.turns.row.2026-12-25.menu"));
  fireEvent.press(
    screen.getByTestId("routines.turns.row.2026-12-25.menu.cancel"),
  );

  expect(screen.getByText("Kitchen · Dishes")).toBeOnTheScreen();
  expect(screen.getByText("Marina's turn")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.turns.row.2026-12-25.badge"),
  ).toBeOnTheScreen();
  expect(vm.onMenu).toHaveBeenCalledWith("2026-12-25");
  expect(vm.onAction).toHaveBeenCalledWith("cancel", "2026-12-25", "q-1");
  expect(screen.queryByTestId("routines.turns.row.2026-12-26.menu")).toBeNull();
});

it("SHOULD close", () => {
  const vm = setup();

  fireEvent.press(screen.getByText("routines.turns.close"));

  expect(vm.onCancel).toHaveBeenCalledTimes(1);
});

it("SHOULD show the skeleton WHILE loading AND the empty text", () => {
  setup({ isLoading: true, rows: [] });
  expect(screen.queryByTestId("routines.turns.row.2026-12-25")).toBeNull();
  screen.unmount();

  setup({ isEmpty: true, rows: [] });
  expect(screen.getByText("routines.turns.empty")).toBeOnTheScreen();
});
