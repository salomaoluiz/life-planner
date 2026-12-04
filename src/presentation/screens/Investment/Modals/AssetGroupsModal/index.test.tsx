import { fireEvent, render, screen } from "@tests";

import matrixTestIds from "@screens/Investment/Matrix/testIds";

import AssetGroupsModal from "./";
import { AssetGroupsModalVM, useAssetGroupsModalViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<AssetGroupsModalVM> = {}) {
  const vm: AssetGroupsModalVM = {
    canSave: true,
    failure: undefined,
    groups: [
      { id: "g1", kind: "WEIGHTED", linked: true, name: "One", weight: 2 },
      {
        id: "g2",
        kind: "ELIMINATORY",
        linked: false,
        name: "Two",
        weight: null,
      },
    ],
    ids: ["g1"],
    isLoading: false,
    isSaving: false,
    onClose: jest.fn(),
    onManage: jest.fn(),
    onSave: jest.fn(),
    onToggle: jest.fn(),
    ...overrides,
  };

  jest.mocked(useAssetGroupsModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<AssetGroupsModal />) };
}

describe("AssetGroupsModal", () => {
  it("SHOULD toggle a group, save AND open the manage link", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId(matrixTestIds.assetGroups.group("g2")));
    fireEvent.press(screen.getByTestId(matrixTestIds.assetGroups.save));
    fireEvent.press(screen.getByTestId(matrixTestIds.assetGroups.manage));

    expect(vm.onToggle).toHaveBeenCalledWith("g2");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onManage).toHaveBeenCalled();
  });

  it("SHOULD say WHEN no group fits AND show the failure", () => {
    setup({
      failure: { key: "investment.matrix.errors.MATRIX_GROUP_NOT_ALLOWED" },
      groups: [],
      ids: [],
    });

    expect(
      screen.getByText("investment.matrix.assetGroups.none"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("investment.matrix.errors.MATRIX_GROUP_NOT_ALLOWED"),
    ).toBeOnTheScreen();
  });
});
