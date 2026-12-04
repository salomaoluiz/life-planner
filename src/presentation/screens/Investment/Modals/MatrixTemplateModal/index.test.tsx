import { fireEvent, render, screen } from "@tests";

import matrixTestIds from "@screens/Investment/Matrix/testIds";

import MatrixTemplateModal from "./";
import {
  MatrixTemplateModalVM,
  useMatrixTemplateModalViewModel,
} from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MatrixTemplateModalVM> = {}) {
  const vm: MatrixTemplateModalVM = {
    applyExisting: true,
    canSave: true,
    failure: undefined,
    groups: [
      {
        classes: [{ assetClass: "BR_REIT" as never, isDefault: true }],
        key: "REIT_ELIMINATORY",
        kind: "ELIMINATORY",
        name: "REIT eliminatory",
        questions: [{ hint: null, text: "Q" }],
        weight: null,
      },
      {
        classes: [{ assetClass: "BR_STOCK" as never, isDefault: false }],
        key: "STOCK",
        kind: "WEIGHTED",
        name: "Stock fundamental",
        questions: [{ hint: null, text: "Q" }],
        weight: 2,
      },
    ],
    isLoading: false,
    isSaving: false,
    keys: ["REIT_ELIMINATORY"],
    onApplyExistingChange: jest.fn(),
    onClose: jest.fn(),
    onSave: jest.fn(),
    onToggle: jest.fn(),
    questionCount: 1,
    selectedCount: 1,
    ...overrides,
  };

  jest.mocked(useMatrixTemplateModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<MatrixTemplateModal />) };
}

describe("MatrixTemplateModal", () => {
  it("SHOULD list the groups, toggle one, toggle the apply flag AND create", () => {
    const { vm } = setup();

    expect(
      screen.getByTestId(matrixTestIds.templateModal.root),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId(matrixTestIds.templateModal.group("STOCK")),
    );
    fireEvent.press(
      screen.getByText("investment.matrix.template.applyExisting"),
    );
    fireEvent.press(screen.getByTestId(matrixTestIds.templateModal.create));

    expect(vm.onToggle).toHaveBeenCalledWith("STOCK");
    expect(vm.onApplyExistingChange).toHaveBeenCalled();
    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD show the loading AND the failure", () => {
    setup({
      failure: { key: "investment.matrix.errors.MATRIX_GROUP_LIMIT" },
      groups: [],
      isLoading: true,
    });

    expect(
      screen.getByText("investment.matrix.errors.MATRIX_GROUP_LIMIT"),
    ).toBeOnTheScreen();
  });
});
