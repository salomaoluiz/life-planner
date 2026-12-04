import { fireEvent, hasText, render, screen } from "@tests";

import matrixTestIds from "@screens/Investment/Matrix/testIds";

import MatrixGroupModal from "./";
import { MatrixGroupModalVM, useMatrixGroupModalViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MatrixGroupModalVM> = {}) {
  const vm: MatrixGroupModalVM = {
    allSelected: false,
    applyExisting: false,
    canSave: true,
    classes: ["BR_STOCK" as never],
    existingCount: 3,
    failure: undefined,
    isEdit: true,
    isLoading: false,
    isSaving: false,
    kind: "WEIGHTED",
    markDefault: true,
    name: "Fundamental",
    nameInvalid: false,
    onAddQuestion: jest.fn(),
    onApplyExistingChange: jest.fn(),
    onClassToggle: jest.fn(),
    onClose: jest.fn(),
    onDefaultChange: jest.fn(),
    onKindChange: jest.fn(),
    onMoveQuestion: jest.fn(),
    onNameChange: jest.fn(),
    onQuestionChange: jest.fn(),
    onRemoveQuestion: jest.fn(),
    onSave: jest.fn(),
    onWeightChange: jest.fn(),
    questions: [{ hint: "", id: "q-1", key: "q-1", text: "Q one" }],
    removesFromAssets: 2,
    weight: 2,
    ...overrides,
  };

  jest.mocked(useMatrixGroupModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<MatrixGroupModal />) };
}

describe("MatrixGroupModal", () => {
  it("SHOULD show the group data AND the questions, edit them AND save", () => {
    const { vm } = setup();

    expect(screen.getByTestId(matrixTestIds.groupModal.name)).toBeOnTheScreen();
    expect(hasText("investment.matrix.group.edit")).toBe(true);
    expect(
      screen.getByText(/investment.matrix.group.applyExisting/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/investment.matrix.group.removesFrom/),
    ).toBeOnTheScreen();

    fireEvent.changeText(
      screen.getByTestId(matrixTestIds.groupModal.name),
      "New",
    );
    fireEvent.changeText(
      screen.getByTestId(matrixTestIds.groupModal.question(0)),
      "Q two",
    );
    fireEvent.press(screen.getByTestId(matrixTestIds.groupModal.addQuestion));
    fireEvent.press(screen.getByTestId(matrixTestIds.groupModal.save));
    fireEvent.press(
      screen.getAllByLabelText("investment.matrix.group.removeQuestion")[0],
    );
    fireEvent.press(screen.getAllByLabelText("investment.matrix.moveUp")[0]);
    fireEvent.press(screen.getAllByLabelText("investment.matrix.moveDown")[0]);
    fireEvent.press(screen.getByTestId(matrixTestIds.groupModal.default));

    expect(vm.onNameChange).toHaveBeenCalledWith("New");
    expect(vm.onQuestionChange).toHaveBeenCalledWith("q-1", "Q two");
    expect(vm.onAddQuestion).toHaveBeenCalled();
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onRemoveQuestion).toHaveBeenCalledWith("q-1");
    expect(vm.onMoveQuestion).toHaveBeenCalledWith("q-1", -1);
    expect(vm.onMoveQuestion).toHaveBeenCalledWith("q-1", 1);
    expect(vm.onDefaultChange).toHaveBeenCalled();
  });

  it("SHOULD hide the weight WHEN eliminatory, show the failure AND the new-group title", () => {
    setup({
      failure: { key: "investment.matrix.errors.MATRIX_GROUP_LIMIT" },
      isEdit: false,
      kind: "ELIMINATORY",
      markDefault: false,
      removesFromAssets: 0,
    });

    expect(hasText("investment.matrix.group.eliminatoryHelp")).toBe(true);
    expect(hasText("investment.matrix.errors.MATRIX_GROUP_LIMIT")).toBe(true);
    expect(hasText("investment.matrix.newGroup")).toBe(true);
  });

  it("SHOULD show a skeleton WHILE the group loads", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId(matrixTestIds.groupModal.name)).toBeNull();
  });
});
