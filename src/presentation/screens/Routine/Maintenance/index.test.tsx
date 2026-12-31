import { fireEvent, render, screen } from "@tests";

import Maintenance from "./";
import { MaintenanceVM, useMaintenanceViewModel } from "./hooks";
import { maintenanceFixture } from "./mocks/maintenance.fixtures";
import { toMaintenanceSections } from "./models/maintenanceRows";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(overrides: Partial<MaintenanceVM> = {}) {
  const maintenance = maintenanceFixture();
  const vm = {
    anyReadOnly: false,
    emptyAll: false,
    errorKey: undefined,
    isEmptyFiltered: false,
    isLoading: false,
    mutations: { dismissToast: jest.fn(), toast: null },
    newSheet: {
      onChange: jest.fn(),
      onClose: jest.fn(),
      onContinue: jest.fn(),
      onCreateRoutine: jest.fn(),
      onUseTemplate: jest.fn(),
      open: false,
      options: [],
      value: undefined,
    },
    onEdit: jest.fn(),
    onMarkDone: jest.fn(),
    onNew: jest.fn(),
    onOpenRoutine: jest.fn(),
    onOwnerChange: jest.fn(),
    onRetry: jest.fn(),
    onRoomChange: jest.fn(),
    onRooms: jest.fn(),
    onSkip: jest.fn(),
    onUseTemplate: jest.fn(),
    onViewHistory: jest.fn(),
    ownerChips: [],
    ownerFilter: "ALL",
    roomChips: [
      { dot: null, id: "ALL", label: "All rooms" },
      { dot: "violet", id: "room-1", label: "Living room" },
      { dot: "teal", id: "room-2", label: "Bathroom" },
    ],
    roomFilter: "ALL",
    sections: toMaintenanceSections({
      languageTag: "en-US",
      maintenance,
      roomFilter: "ALL",
      t: t as never,
    }),
    ...overrides,
  } as unknown as MaintenanceVM;

  jest.mocked(useMaintenanceViewModel).mockReturnValue(vm);
  render(<Maintenance />);

  return vm;
}

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key}:${JSON.stringify(params)}` : key;
}

describe.each(["compact", "expanded"] as const)("on %s", (breakpoint) => {
  beforeEach(() => setBreakpoint(breakpoint));

  it("SHOULD list the three sections with a row per task AND mark one done", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.maintenance.screen")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.maintenance.section.overdue"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.maintenance.section.soon"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.maintenance.section.later"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Clean the AC filter")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.maintenance.markDone.t-1"));

    expect(vm.onMarkDone).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: "2026-11-12", taskId: "t-1" }),
    );
  });

  it("SHOULD filter by room through the chips", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.maintenance.roomChip.room-2"));

    expect(vm.onRoomChange).toHaveBeenCalledWith("room-2");
    expect(
      screen.getByTestId("routines.maintenance.roomChips"),
    ).toBeOnTheScreen();
  });

  it("SHOULD open Rooms AND New maintenance", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.maintenance.rooms"));
    fireEvent.press(screen.getByTestId("routines.maintenance.new"));

    expect(vm.onRooms).toHaveBeenCalled();
    expect(vm.onNew).toHaveBeenCalled();
  });

  it("SHOULD open the row menu AND pick its four entries", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.maintenance.menu.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menuSkip.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menu.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menuHistory.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menu.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menuEdit.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menu.t-1"));
    fireEvent.press(screen.getByTestId("routines.maintenance.menuRoutine.t-1"));

    expect(vm.onSkip).toHaveBeenCalled();
    expect(vm.onViewHistory).toHaveBeenCalled();
    expect(vm.onEdit).toHaveBeenCalled();
    expect(vm.onOpenRoutine).toHaveBeenCalled();
  });

  it("SHOULD hide the owner chips with one owner AND show them with several", () => {
    setup();
    expect(screen.queryByTestId("routines.maintenance.ownerChips")).toBeNull();
    screen.unmount();

    const vm = setup({
      ownerChips: [
        {
          id: "all",
          label: "All",
          testID: "routines.maintenance.ownerChip.ALL",
          value: "ALL",
        },
        {
          id: "f-1",
          label: "Family One",
          testID: "routines.maintenance.ownerChip.f-1",
          value: "f-1",
        },
      ],
    });

    fireEvent.press(screen.getByTestId("routines.maintenance.ownerChip.f-1"));

    expect(vm.onOwnerChange).toHaveBeenCalledWith("f-1");
  });

  it("SHOULD show the skeleton WHILE loading, the error with a retry AND the empty state with its two actions", () => {
    setup({ isLoading: true });
    expect(
      screen.getByTestId("routines.maintenance.loading"),
    ).toBeOnTheScreen();
    screen.unmount();

    const failed = setup({ errorKey: "routines.maintenance.error" });
    fireEvent.press(screen.getByText("common.actions.tryAgain"));
    expect(failed.onRetry).toHaveBeenCalled();
    screen.unmount();

    const empty = setup({ emptyAll: true, sections: [] });
    fireEvent.press(screen.getByTestId("routines.maintenance.empty-action"));
    fireEvent.press(screen.getByTestId("routines.maintenance.emptyTemplate"));

    expect(empty.onNew).toHaveBeenCalled();
    expect(empty.onUseTemplate).toHaveBeenCalled();
  });

  it("SHOULD say there is no maintenance in the room WHEN the filter hides every row", () => {
    setup({ isEmptyFiltered: true, sections: [] });

    expect(
      screen.getByText("routines.maintenance.noneInRoom"),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide Mark done on a read-only family AND on a task without a next date", () => {
    const maintenance = maintenanceFixture();

    maintenance.sections.overdue[0] = {
      ...maintenance.sections.overdue[0],
      readOnly: true,
    };
    setup({
      anyReadOnly: true,
      sections: toMaintenanceSections({
        languageTag: "en-US",
        maintenance,
        roomFilter: "ALL",
        t: t as never,
      }),
    });

    expect(
      screen.queryByTestId("routines.maintenance.markDone.t-1"),
    ).toBeNull();
    expect(
      screen.getByTestId("routines.maintenance.markDone.t-2"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.maintenance.readOnly"),
    ).toBeOnTheScreen();
  });

  it("SHOULD pick the routine of a new maintenance OR offer the template WHEN there is none", () => {
    const withRoutines = setup({
      newSheet: {
        onChange: jest.fn(),
        onClose: jest.fn(),
        onContinue: jest.fn(),
        onCreateRoutine: jest.fn(),
        onUseTemplate: jest.fn(),
        open: true,
        options: [{ label: "Home", value: "r-1" }],
        value: "r-1",
      },
    });

    fireEvent.press(screen.getByTestId("routines.maintenance.newContinue"));
    fireEvent.press(screen.getByTestId("routines.maintenance.newCreate"));

    expect(withRoutines.newSheet.onContinue).toHaveBeenCalled();
    expect(withRoutines.newSheet.onCreateRoutine).toHaveBeenCalled();
    screen.unmount();

    const without = setup({
      newSheet: {
        onChange: jest.fn(),
        onClose: jest.fn(),
        onContinue: jest.fn(),
        onCreateRoutine: jest.fn(),
        onUseTemplate: jest.fn(),
        open: true,
        options: [],
        value: undefined,
      },
    });

    expect(
      screen.getByTestId("routines.maintenance.newEmpty"),
    ).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("routines.maintenance.newTemplate"));

    expect(without.newSheet.onUseTemplate).toHaveBeenCalled();
  });
});
