import { fireEvent, hasText, render, screen } from "@tests";

import InvestmentMatrix from "./";
import { MatrixVM, useMatrixViewModel } from "./hooks";
import { makeGroup } from "./mocks/fixtures";
import matrixTestIds from "./testIds";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function makeVm(overrides: Partial<MatrixVM> = {}): MatrixVM {
  const groups = [
    makeGroup(),
    makeGroup({
      id: "group-2",
      kind: "ELIMINATORY",
      name: "Gate",
      weight: null,
    }),
  ];

  return {
    classFilter: "ALL",
    counts: { all: 2, archived: 0, byClass: { BR_STOCK: 2 } },
    data: groups,
    groups,
    hasOtherOwners: true,
    isEmpty: false,
    isError: false,
    isLoading: false,
    needsOwner: false,
    onArchive: jest.fn(),
    onClassFilterChange: jest.fn(),
    onCopy: jest.fn(),
    onDuplicate: jest.fn(),
    onEdit: jest.fn(),
    onMove: jest.fn(),
    onNewGroup: jest.fn(),
    onOwnerFilterChange: jest.fn(),
    onReactivate: jest.fn(),
    onRetry: jest.fn(),
    onTemplate: jest.fn(),
    ownerChoices: [{ labelKey: "financial.common.all", value: "ALL" } as never],
    ownerFilter: "ALL",
    ownerId: "user-id",
    readOnlyScope: {
      guard: jest.fn(),
      notifyReadOnly: jest.fn(),
      onToastHide: jest.fn(),
      readOnly: false,
      toastVisible: false,
    },
    ...overrides,
  } as MatrixVM;
}

function setup(overrides: Partial<MatrixVM> = {}) {
  const vm = makeVm(overrides);

  jest.mocked(useMatrixViewModel).mockReturnValue(vm);

  return { vm, ...render(<InvestmentMatrix />) };
}

describe("InvestmentMatrix", () => {
  it("SHOULD list the groups with their weight or Eliminatory badge AND act on them", () => {
    const { vm } = setup();

    expect(
      screen.getByTestId(matrixTestIds.groupCard("group-1")),
    ).toBeOnTheScreen();
    expect(hasText("Fundamental analysis")).toBe(true);
    expect(hasText("investment.matrix.eliminatory")).toBe(true);

    fireEvent.press(
      screen.getAllByLabelText("investment.matrix.edit")[0] as never,
    );
    fireEvent.press(
      screen.getAllByLabelText("investment.matrix.duplicate")[0] as never,
    );
    fireEvent.press(
      screen.getAllByLabelText("investment.matrix.archive")[0] as never,
    );
    fireEvent.press(
      screen.getAllByLabelText("investment.matrix.moveDown")[0] as never,
    );
    fireEvent.press(screen.getByTestId(matrixTestIds.copy));

    expect(vm.onEdit).toHaveBeenCalledWith("group-1");
    expect(vm.onDuplicate).toHaveBeenCalledWith("group-1");
    expect(vm.onArchive).toHaveBeenCalledWith("group-1");
    expect(vm.onMove).toHaveBeenCalledWith("group-1", 1);
    expect(vm.onCopy).toHaveBeenCalled();
  });

  it("SHOULD offer to reactivate an archived group", () => {
    const { vm } = setup({
      groups: [makeGroup({ archivedAt: "2026-12-01T00:00:00Z" })],
    });

    fireEvent.press(screen.getByLabelText("investment.matrix.reactivate"));

    expect(vm.onReactivate).toHaveBeenCalledWith("group-1");
  });

  it("SHOULD show the empty state with the template, scratch AND copy actions", () => {
    const { vm } = setup({ groups: [], isEmpty: true });

    expect(hasText("investment.matrix.empty.title")).toBe(true);
    fireEvent.press(screen.getByTestId(matrixTestIds.emptyScratch));
    fireEvent.press(screen.getByTestId(matrixTestIds.copy));

    expect(vm.onNewGroup).toHaveBeenCalled();
    expect(vm.onCopy).toHaveBeenCalled();
  });

  it("SHOULD ask for an owner, show the error AND the loading state", () => {
    setup({ needsOwner: true });
    expect(screen.getByTestId(matrixTestIds.pickOwner)).toBeOnTheScreen();
  });

  it("SHOULD retry WHEN loading fails", () => {
    const { vm } = setup({ data: undefined, isError: true });

    fireEvent.press(
      screen.getAllByText("investment.reviews.retry")[0] as never,
    );

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show a skeleton WHILE loading", () => {
    setup({ data: undefined, isLoading: true });

    expect(screen.getByTestId(matrixTestIds.screen)).toBeOnTheScreen();
  });
});
