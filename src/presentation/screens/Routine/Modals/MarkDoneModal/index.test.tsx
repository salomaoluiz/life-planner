import { act, fireEvent, render, screen } from "@tests";

import MarkDoneModal from "./";
import { MarkDoneVM, useMarkDoneViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MarkDoneVM> = {}) {
  const vm = {
    doneBy: {
      options: [
        { label: "You", value: "u-1" },
        { label: "Bia", value: "u-2" },
      ],
      value: "u-1",
    },
    doneOn: "2026-12-24",
    doneOnInvalid: false,
    doneOnRange: { max: "2026-12-24", min: "2026-12-17" },
    editableDoneOn: true,
    errorKey: undefined,
    isFamily: true,
    isLoading: false,
    isSaving: false,
    next: "Next time: 03/24/2027 (counts from today)",
    note: "",
    noteCount: "0/200",
    noteInvalid: false,
    onCancel: jest.fn(),
    onDoneByChange: jest.fn(),
    onDoneOnChange: jest.fn(),
    onNoteChange: jest.fn(),
    onQuantityChange: jest.fn(),
    onSubmit: jest.fn(),
    onToggleSkip: jest.fn(),
    stockCards: [],
    taskName: "Clean the filter",
    title: "Mark done: Clean the filter",
    today: "2026-12-24",
    ...overrides,
  } as unknown as MarkDoneVM;

  jest.mocked(useMarkDoneViewModel).mockReturnValue(vm);
  render(<MarkDoneModal />);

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

  it("SHOULD title the dialog with the task, type the note, show the next time AND confirm or cancel", () => {
    const vm = setup();

    expect(screen.getByText("Mark done: Clean the filter")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.markDone.next-value"),
    ).toHaveTextContent("Next time: 03/24/2027 (counts from today)");
    expect(screen.getByText("0/200")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.markDone.screen-close")).toBeNull();

    fireEvent.changeText(
      screen.getByTestId("routines.markDone.note"),
      "Changed the filter",
    );
    fireEvent.press(screen.getByTestId("routines.markDone.confirm"));
    fireEvent.press(screen.getByTestId("routines.markDone.cancel"));

    expect(vm.onNoteChange).toHaveBeenCalledWith("Changed the filter");
    expect(vm.onSubmit).toHaveBeenCalledTimes(1);
    expect(vm.onCancel).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show Done by only for a family routine", () => {
    setup();
    expect(screen.getByTestId("routines.markDone.doneBy")).toBeOnTheScreen();
    screen.unmount();

    setup({ isFamily: false });
    expect(screen.queryByTestId("routines.markDone.doneBy")).toBeNull();
  });

  it("SHOULD disable the day for a calendar task", () => {
    setup({ editableDoneOn: false });

    expect(
      screen.getByTestId("routines.markDone.doneOn").props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });

  it("SHOULD show the refusal AND the errors under the fields", () => {
    setup({
      doneOnInvalid: true,
      errorKey: "routines.errors.MARK_NOT_LATEST",
      noteInvalid: true,
    });

    expect(screen.getByTestId("routines.markDone.error")).toHaveTextContent(
      "routines.errors.MARK_NOT_LATEST",
    );
    expect(
      screen.getByText("routines.errors.DONE_ON_INVALID"),
    ).toBeOnTheScreen();
    expect(screen.getByText("routines.errors.NOTE_TOO_LONG")).toBeOnTheScreen();
  });

  it("SHOULD report the picked day AND ignore a cleared one", () => {
    const vm = setup();
    const picker = screen.getByTestId("routines.markDone.doneOn-picker");

    act(() => picker.props.onConfirm({ date: new Date(2026, 11, 22) }));
    act(() => picker.props.onConfirm({ date: undefined }));

    expect(vm.onDoneOnChange).toHaveBeenCalledTimes(1);
    expect(vm.onDoneOnChange).toHaveBeenCalledWith("2026-12-22");
  });

  it("SHOULD hide the next time line WHEN there is no preview", () => {
    setup({ next: "" });

    expect(screen.queryByTestId("routines.markDone.next")).toBeNull();
  });

  it("SHOULD show the ask cards of an ASK task AND pass what is typed or skipped (spec 186)", () => {
    const vm = setup({
      stockCards: [
        {
          badgeKey: "ok",
          itemId: "i-1",
          line: { kind: "inStock", stock: "1.2 kg", times: 6 },
          name: "Dog food",
          skipped: false,
          state: "OK",
          text: "200",
          unitLabel: "g",
        },
      ],
    });

    expect(
      screen.getByTestId("routines.markSheet.stock.i-1.quantity"),
    ).toBeOnTheScreen();

    fireEvent.changeText(
      screen.getByTestId("routines.markSheet.stock.i-1.quantity"),
      "150",
    );
    fireEvent.press(screen.getByTestId("routines.markSheet.stock.i-1.skip"));

    expect(vm.onQuantityChange).toHaveBeenCalledWith("i-1", "150");
    expect(vm.onToggleSkip).toHaveBeenCalledWith("i-1");
  });

  it("SHOULD show no ask card WHEN the task has none", () => {
    setup();

    expect(
      screen.queryByTestId("routines.markSheet.stock.i-1.quantity"),
    ).toBeNull();
  });

  it("SHOULD show a skeleton WHILE the task loads", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId("routines.markDone.note")).toBeNull();
  });
});

describe("phone sheet", () => {
  it("SHOULD name the sheet Mark done with the task under it AND show the next time as a line", () => {
    setup();

    expect(
      screen.getByTestId("routines.markDone.screen-title"),
    ).toHaveTextContent("routines.markDone.confirm");
    expect(screen.getByText("Clean the filter")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.markDone.next")).toHaveTextContent(
      "Next time: 03/24/2027 (counts from today)",
    );
  });
});
