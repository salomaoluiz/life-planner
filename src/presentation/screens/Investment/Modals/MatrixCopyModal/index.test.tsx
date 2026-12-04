import { fireEvent, render, screen } from "@tests";

import { makeGroup } from "@screens/Investment/Matrix/mocks/fixtures";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import MatrixCopyModal from "./";
import { MatrixCopyModalVM, useMatrixCopyModalViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MatrixCopyModalVM> = {}) {
  const vm: MatrixCopyModalVM = {
    applyExisting: false,
    canSave: true,
    chosenIds: ["group-1"],
    failure: undefined,
    groups: [makeGroup()],
    isLoading: false,
    isSaving: false,
    onApplyExistingChange: jest.fn(),
    onClose: jest.fn(),
    onSave: jest.fn(),
    onSourceChange: jest.fn(),
    onToggle: jest.fn(),
    sourceChoices: [{ label: "Family", value: "family-1" }],
    sourceId: "family-1",
    ...overrides,
  };

  jest.mocked(useMatrixCopyModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<MatrixCopyModal />) };
}

describe("MatrixCopyModal", () => {
  it("SHOULD pick the source, toggle a group AND copy", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByText("Family"));
    fireEvent.press(
      screen.getByTestId(matrixTestIds.copyModal.group("group-1")),
    );
    fireEvent.press(
      screen.getByText("investment.matrix.copyModal.applyExisting"),
    );
    fireEvent.press(screen.getByTestId(matrixTestIds.copyModal.save));

    expect(vm.onToggle).toHaveBeenCalledWith("group-1");
    expect(vm.onApplyExistingChange).toHaveBeenCalled();
    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD say WHEN the source has no group AND show the failure", () => {
    setup({
      failure: { key: "investment.matrix.errors.MATRIX_GROUP_LIMIT" },
      groups: [],
    });

    expect(
      screen.getByText("investment.matrix.copyModal.none"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("investment.matrix.errors.MATRIX_GROUP_LIMIT"),
    ).toBeOnTheScreen();
  });
});
