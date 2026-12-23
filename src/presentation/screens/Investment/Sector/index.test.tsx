import { fireEvent, hasText, render, screen } from "@tests";

import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import investmentTestIds from "@screens/Investment/testIds";

import SectorDialog from "./";
import useSectorDialogViewModel, {
  SectorDialogAsset,
  SectorDialogVM,
} from "./hooks/useSectorDialogViewModel";

jest.mock("./hooks/useSectorDialogViewModel", () => ({
  __esModule: true,
  default: jest.fn(),
  SECTOR_MAX: 60,
}));

const ids = investmentTestIds.sector;
const asset: SectorDialogAsset = {
  assetClass: InvestmentAssetClass.BR_STOCK,
  id: "asset-1",
  name: "Test Bank",
  sector: "Test banks",
  sectorSource: "MANUAL",
  ticker: "TEST3",
};

function setup(overrides: Partial<SectorDialogVM> = {}) {
  const vm: SectorDialogVM = {
    canBackToAuto: true,
    canSave: true,
    failure: undefined,
    isSaving: false,
    onBackToAuto: jest.fn(),
    onChange: jest.fn(),
    onChip: jest.fn(),
    onSave: jest.fn(),
    sectors: ["Test banks", "Test energy"],
    text: "Test banks",
    tooLong: false,
    ...overrides,
  };
  const onClose = jest.fn();

  jest.mocked(useSectorDialogViewModel).mockReturnValue(vm);

  return {
    onClose,
    vm,
    ...render(<SectorDialog asset={asset} onClose={onClose} visible />),
  };
}

it("SHOULD show the field, the sectors in use AND save, cancel AND go back to automatic", () => {
  const { onClose, vm } = setup();

  expect(hasText("investment.asset.sector.help")).toBe(true);
  fireEvent.changeText(screen.getByTestId(ids.input), "Test energy");
  fireEvent.press(screen.getByTestId(ids.chip(1)));
  fireEvent.press(screen.getByTestId(ids.save));
  fireEvent.press(screen.getByTestId(ids.backToAuto));
  fireEvent.press(screen.getByTestId(ids.cancel));

  expect(vm.onChange).toHaveBeenCalledWith("Test energy");
  expect(vm.onChip).toHaveBeenCalledWith("Test energy");
  expect(vm.onSave).toHaveBeenCalledTimes(1);
  expect(vm.onBackToAuto).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD hide the chips AND the way back WHEN there is nothing to offer, AND show the errors", () => {
  setup({
    canBackToAuto: false,
    failure: { key: "investment.errors.archived" },
    sectors: [],
    tooLong: true,
  });

  expect(screen.queryByTestId(ids.chip(0))).toBeNull();
  expect(screen.queryByTestId(ids.backToAuto)).toBeNull();
  expect(hasText("investment.asset.sector.tooLong")).toBe(true);
  expect(hasText("investment.errors.archived")).toBe(true);
});

it("SHOULD title the dialog with the asset name WHEN it has no ticker", () => {
  const { unmount } = setup();

  unmount();
  jest.mocked(useSectorDialogViewModel).mockReturnValue({
    canBackToAuto: false,
    canSave: false,
    failure: undefined,
    isSaving: false,
    onBackToAuto: jest.fn(),
    onChange: jest.fn(),
    onChip: jest.fn(),
    onSave: jest.fn(),
    sectors: [],
    text: "",
    tooLong: false,
  });
  render(
    <SectorDialog
      asset={{ ...asset, ticker: null }}
      onClose={jest.fn()}
      visible
    />,
  );

  expect(
    screen.getAllByText(/investment.asset.sector.edit/).length,
  ).toBeGreaterThan(0);
});
