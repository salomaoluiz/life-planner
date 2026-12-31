import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import LinkExpensesModal from "./";
import { LinkExpensesVM, useLinkExpensesViewModel } from "./hooks";

jest.mock("./hooks");

function row(groupId: string, overrides: Record<string, unknown> = {}) {
  return {
    amount: "R$ 48,90",
    description: `Row ${groupId}`,
    groupId,
    key: `SINGLE:${groupId}`,
    meta: "22 dec · Pet › Food",
    selected: false,
    ...overrides,
  };
}

function setup(overrides: Partial<LinkExpensesVM> = {}) {
  const vm = {
    canExtend: true,
    confirmLabel: "routines.linkExpenses.confirm_other",
    countText: "2 expenses",
    days: 90,
    errorKey: undefined,
    hasMore: true,
    isFamily: true,
    isLoading: false,
    isLoadingMore: false,
    isSaving: false,
    items: [row("g-2", { linkedLabel: 'linked to "Walks"' }), row("g-3")],
    loadError: false,
    onCancel: jest.fn(),
    onExtend: jest.fn(),
    onLoadMore: jest.fn(),
    onQueryChange: jest.fn(),
    onSubmit: jest.fn(),
    onTaskChange: jest.fn(),
    onToggle: jest.fn(),
    query: "",
    refused: [],
    selectedCount: 2,
    sheetTitle: "routines.linkExpenses.title",
    subtitle: "Family and members' personal ones · last 90 days",
    suggestions: [row("g-1", { selected: true })],
    taskId: "none",
    taskOptions: [
      { label: "Routine only", value: "none" },
      { label: "Bath", value: "t-1" },
    ],
    title: "Link expenses to Pet care",
    total: "R$ 97,80",
    totalForeign: false,
    ...overrides,
  } as unknown as LinkExpensesVM;

  jest.mocked(useLinkExpensesViewModel).mockReturnValue(vm);
  render(<LinkExpensesModal />);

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

  it("SHOULD title the dialog with the routine, show the suggestions, the list, the total AND the notes", () => {
    setup();

    expect(screen.getByText("Link expenses to Pet care")).toBeOnTheScreen();
    expect(
      screen.getByText("Family and members' personal ones · last 90 days"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        "ROUTINES.LINKEXPENSES.SUGGESTIONS · ROUTINES.LINKEXPENSES.SUGGESTIONSNOTE",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.linkExpenses.candidate.g-1"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.linkExpenses.candidate.g-3"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.linkExpenses.total")).toHaveTextContent(
      "R$ 97,80",
    );
    expect(screen.getByTestId("routines.linkExpenses.note")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.linkExpenses.candidate.g-2.linked"),
    ).toBeOnTheScreen();
  });

  it("SHOULD toggle a row, load more, go back, search AND confirm or cancel", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.linkExpenses.candidate.g-3"));
    fireEvent.press(screen.getByTestId("routines.linkExpenses.loadMore"));
    fireEvent.press(screen.getByTestId("routines.linkExpenses.period"));
    fireEvent.changeText(
      screen.getByTestId("routines.linkExpenses.search"),
      "vet",
    );
    fireEvent.press(screen.getByTestId("routines.linkExpenses.confirm"));
    fireEvent.press(screen.getByTestId("routines.linkExpenses.cancel"));

    expect(vm.onToggle).toHaveBeenCalledWith("SINGLE:g-3");
    expect(vm.onLoadMore).toHaveBeenCalled();
    expect(vm.onExtend).toHaveBeenCalled();
    expect(vm.onQueryChange).toHaveBeenCalledWith("vet");
    expect(vm.onSubmit).toHaveBeenCalled();
    expect(vm.onCancel).toHaveBeenCalled();
  });

  it("SHOULD draw the picked row with the picked fill AND the buttons with radius 10", () => {
    setup();

    expect(
      StyleSheet.flatten(
        screen.getByTestId("routines.linkExpenses.candidate.g-1").props.style,
      ),
    ).toEqual(expect.objectContaining({ borderColor: "#3F4AC0" }));
    expect(
      StyleSheet.flatten(
        screen.getByTestId("routines.linkExpenses.confirm").props.style,
      ),
    ).toEqual(expect.objectContaining({ borderRadius: 10, height: 44 }));
  });

  it("SHOULD disable the confirm WHEN nothing is picked AND say the limit WHEN the period cannot grow", () => {
    setup({ canExtend: false, selectedCount: 0 });

    expect(
      screen.getByTestId("routines.linkExpenses.confirm").props
        .accessibilityState,
    ).toEqual(expect.objectContaining({ disabled: true }));
    expect(
      screen.getByText("routines.linkExpenses.earlierLimit"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the refusal with a line per refused group", () => {
    setup({
      errorKey: "routines.errors.ROUTINE_LINK_NOT_ALLOWED",
      refused: [
        {
          description: "Row g-1",
          key: "g-1",
          reason: "TRANSFER",
          reasonKey: "routines.linkExpenses.refusal.TRANSFER",
        },
      ],
    } as never);

    expect(
      screen.getByText("routines.errors.ROUTINE_LINK_NOT_ALLOWED"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.linkExpenses.refused.g-1"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the empty text AND the load error", () => {
    setup({ items: [], suggestions: [] });
    expect(screen.getByTestId("routines.linkExpenses.empty")).toBeOnTheScreen();
    screen.unmount();
    setup({ items: [], loadError: true, suggestions: [] });
    expect(screen.getByTestId("routines.linkExpenses.error")).toBeOnTheScreen();
  });
});

describe("phone sheet", () => {
  it("SHOULD title the sheet, hide the aside AND confirm with the full width button", () => {
    const vm = setup();

    expect(screen.getByText("routines.linkExpenses.title")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.linkExpenses.total")).toBeNull();
    expect(
      screen.getByText("ROUTINES.LINKEXPENSES.SUGGESTIONS"),
    ).toBeOnTheScreen();
    expect(
      StyleSheet.flatten(
        screen.getByTestId("routines.linkExpenses.confirm").props.style,
      ),
    ).toEqual(expect.objectContaining({ alignSelf: "stretch", height: 48 }));

    fireEvent.press(screen.getByTestId("routines.linkExpenses.confirm"));

    expect(vm.onSubmit).toHaveBeenCalled();
  });

  it("SHOULD set nativeID = testID on the rows", () => {
    setup();

    expect(
      screen.getByTestId("routines.linkExpenses.candidate.g-3").props.nativeID,
    ).toBe("routines.linkExpenses.candidate.g-3");
  });
});

describe("states", () => {
  it("SHOULD show the skeleton AND no period line WHILE loading", () => {
    setup({ isLoading: true, items: [], suggestions: [] });

    expect(screen.queryByTestId("routines.linkExpenses.empty")).toBeNull();
    expect(screen.queryByTestId("routines.linkExpenses.period")).toBeNull();
  });

  it("SHOULD show a refusal line without a reason AND the foreign note", () => {
    wide();
    setup({
      errorKey: "routines.errors.ROUTINE_LINK_NOT_ALLOWED",
      refused: [{ description: "Row g-1", key: "g-1", reason: "OTHER" }],
      totalForeign: true,
    } as never);

    expect(
      screen.getByTestId("routines.linkExpenses.refused.g-1"),
    ).toHaveTextContent("Row g-1");
    expect(screen.getByText("routines.linkExpenses.foreign")).toBeOnTheScreen();
  });

  it("SHOULD keep the rows AND show the error WHEN a later page fails", () => {
    setup({ loadError: true });

    expect(screen.getByTestId("routines.linkExpenses.error")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.linkExpenses.candidate.g-3"),
    ).toBeOnTheScreen();
  });
});
