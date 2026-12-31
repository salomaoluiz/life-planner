import { fireEvent, render, screen } from "@tests";

import RoomsModal from "./";
import { RoomsVM, useRoomsViewModel } from "./hooks";
import { defaultRoomForm } from "./models/roomForm";

jest.mock("./hooks");
jest.mock(
  "@screens/Financial/Categories/modals/NewCategoryModal/hooks/useIconSearch",
  () => ({
    __esModule: true,
    default: () => ({ icons: [], status: "idle" }),
  }),
);

function room(id: string, name: string, taskCount: number) {
  return {
    color: "#C2410C",
    countText: taskCount === 0 ? "No tasks" : `${taskCount} tasks`,
    icon: "home",
    id,
    name,
    owner: { id: "u-1", type: "USER" },
    position: 1,
    taskCount,
  };
}

function setup(overrides: Partial<RoomsVM> = {}) {
  const vm = {
    busy: false,
    deleting: null,
    editingId: null,
    form: defaultRoomForm(),
    formError: undefined,
    formOpen: false,
    isLoading: false,
    isLoadingFailed: false,
    limitReached: false,
    nameError: undefined,
    onClose: jest.fn(),
    onColorChange: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onFormClose: jest.fn(),
    onIconChange: jest.fn(),
    onMove: jest.fn(),
    onNameChange: jest.fn(),
    onNew: jest.fn(),
    onOwnerChange: jest.fn(),
    onReorder: jest.fn(),
    onSubmit: jest.fn(),
    ownerId: "u-1",
    ownerName: "Silva",
    ownerOptions: [
      { id: "u-1", label: "Personal" },
      { id: "f-1", label: "Silva" },
    ],
    readOnly: false,
    rooms: [room("a", "Kitchen", 6), room("b", "Garage", 0)],
    showOwnerPicker: false,
    triedSave: false,
    ...overrides,
  } as unknown as RoomsVM;

  jest.mocked(useRoomsViewModel).mockReturnValue(vm);
  render(<RoomsModal />);

  return vm;
}

function wide() {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("expanded");
}

afterEach(() => {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("compact");
});

describe("wide dialog", () => {
  beforeEach(wide);

  it("SHOULD list the rooms with their task count, Edit, Delete AND Move up / down", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.rooms.screen-title")).toHaveTextContent(
      'routines.rooms.title {"owner":"Silva"}',
    );
    expect(screen.getByTestId("routines.rooms.count.a")).toHaveTextContent(
      "6 tasks",
    );
    expect(screen.getByTestId("routines.rooms.count.b")).toHaveTextContent(
      "No tasks",
    );
    expect(screen.getByTestId("routines.rooms.move.a.up")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.rooms.move.b.down")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.rooms.edit.a"));
    fireEvent.press(screen.getByTestId("routines.rooms.delete.b"));
    fireEvent.press(screen.getByTestId("routines.rooms.move.b.up"));

    expect(vm.onEdit).toHaveBeenCalledWith("a");
    expect(vm.onDeleteRequest).toHaveBeenCalledWith("b");
    expect(vm.onReorder).toHaveBeenCalledWith([
      expect.objectContaining({ id: "b" }),
      expect.objectContaining({ id: "a" }),
    ]);
  });

  it("SHOULD show the form beside the list, name it New room AND submit", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.rooms.form")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.rooms.formTitle")).toHaveTextContent(
      "routines.rooms.newTitle",
    );

    fireEvent.changeText(screen.getByTestId("routines.rooms.name"), "Office");
    fireEvent.press(screen.getByTestId("routines.rooms.color.#0E7490"));
    fireEvent.press(screen.getByTestId("routines.rooms.submit"));

    expect(vm.onNameChange).toHaveBeenCalledWith("Office");
    expect(vm.onColorChange).toHaveBeenCalledWith("#0E7490");
    expect(vm.onSubmit).toHaveBeenCalledTimes(1);
  });

  it("SHOULD name the form Edit room WITH a cancel link WHEN editing", () => {
    const vm = setup({ editingId: "a" });

    expect(screen.getByTestId("routines.rooms.formTitle")).toHaveTextContent(
      "routines.rooms.editTitle",
    );

    fireEvent.press(screen.getByTestId("routines.rooms.cancelEdit"));

    expect(vm.onFormClose).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the delete confirmation WITH the count AND confirm or cancel it", () => {
    const vm = setup({
      deleting: {
        body: "3 tasks lose their room.",
        id: "a",
        title: 'Delete "Laundry"?',
      } as never,
    });

    expect(screen.getByText('Delete "Laundry"?')).toBeOnTheScreen();
    expect(screen.getByText("3 tasks lose their room.")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.rooms.deleteConfirm-confirm"));
    fireEvent.press(screen.getByTestId("routines.rooms.deleteConfirm-cancel"));

    expect(vm.onDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(vm.onDeleteCancel).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show a name error under the field AND the limit alert", () => {
    setup({
      limitReached: true,
      nameError: "Another room already has this name.",
    });

    expect(
      screen.getByText("Another room already has this name."),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.rooms.limit")).toBeOnTheScreen();
  });

  it("SHOULD show the empty text WITH the form WHEN the owner has no room", () => {
    setup({ rooms: [] });

    expect(screen.getByTestId("routines.rooms.empty")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.rooms.form")).toBeOnTheScreen();
  });

  it("SHOULD show the owner chips only WITH more than one owner AND switch owner", () => {
    const vm = setup({ showOwnerPicker: true });

    fireEvent.press(screen.getByTestId("routines.rooms.owner.f-1"));

    expect(vm.onOwnerChange).toHaveBeenCalledWith("f-1");
    expect(screen.getByTestId("routines.rooms.owners")).toBeOnTheScreen();
  });

  it("SHOULD hide the form AND the row actions on a read-only list", () => {
    setup({ readOnly: true });

    expect(screen.queryByTestId("routines.rooms.form")).toBeNull();
    expect(screen.queryByTestId("routines.rooms.edit.a")).toBeNull();
    expect(screen.queryByTestId("routines.rooms.move.a.up")).toBeNull();
  });

  it("SHOULD close WITH the close button", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.rooms.screen-close"));

    expect(vm.onClose).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show a skeleton WHILE loading AND the error text WHEN the load failed", () => {
    setup({ isLoading: true, rooms: [] });
    expect(screen.queryByTestId("routines.rooms.empty")).toBeNull();
    screen.unmount();

    setup({ isLoadingFailed: true, rooms: [] });
    expect(screen.getByText("routines.rooms.error")).toBeOnTheScreen();
  });
});

describe("phone sheet", () => {
  it("SHOULD list the rooms WITH a New room button AND no form until it opens", () => {
    const vm = setup();

    expect(screen.queryByTestId("routines.rooms.form")).toBeNull();

    fireEvent.press(screen.getByTestId("routines.rooms.new"));

    expect(vm.onNew).toHaveBeenCalledTimes(1);
  });

  it("SHOULD open the form in a nested sheet WHEN the form is open", () => {
    setup({ formOpen: true });

    expect(screen.getByTestId("routines.rooms.form")).toBeOnTheScreen();
  });
});
