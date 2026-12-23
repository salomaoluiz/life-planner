import { render } from "@tests";

import { InvestmentAssetClass } from "@domain/entities/investment/enums";

import AssetModal from "../";
import { AssetModalVM, useAssetModalViewModel } from "../hooks";

jest.mock("../hooks");
jest.mock("@screens/Investment/Sector", () => {
  const { View } = jest.requireActual("react-native");

  return {
    __esModule: true,
    default: (props: { visible: boolean }) => (
      <View testID={`sector-dialog-${props.visible}`} />
    ),
  };
});

const defaultViewModel: AssetModalVM = {
  assetClass: InvestmentAssetClass.BR_STOCK,
  calculated: false,
  classChange: null,
  classHintKey: "investment.form.asset.classHint",
  classLocked: false,
  classNotice: null,
  classOptions: [
    {
      labelKey: "investment.class.BR_STOCK",
      value: InvestmentAssetClass.BR_STOCK,
    },
  ],
  currency: "BRL",
  currencyOptions: ["BRL", "USD"],
  currencyReadOnly: false,
  currentValue: "",
  currentValueError: undefined,
  discardOpen: false,
  failure: undefined,
  isEditing: false,
  isLoading: false,
  isNotFound: false,
  isSaving: false,
  name: "",
  nameError: undefined,
  onAssetClassChange: jest.fn(),
  onCalculatedChange: jest.fn(),
  onClassChangeCancel: jest.fn(),
  onClassChangeConfirm: jest.fn(),
  onClose: jest.fn(),
  onCurrencyChange: jest.fn(),
  onCurrentValueChange: jest.fn(),
  onDiscardCancel: jest.fn(),
  onDiscardConfirm: jest.fn(),
  onNameChange: jest.fn(),
  onOwnerChange: jest.fn(),
  onSave: jest.fn(),
  onScoreChange: jest.fn(),
  onSectorClose: jest.fn(),
  onSectorOpen: jest.fn(),
  onTickerChange: jest.fn(),
  onTickerSelect: jest.fn(),
  ownerChoices: [{ labelKey: "financial.common.personal", value: "user-1" }],
  ownerId: "user-1",
  pickedQuote: null,
  quotedMarket: null,
  score: null,
  searchUnavailable: false,
  sectorAsset: undefined,
  sectorOpen: false,
  showCalculated: false,
  suggestions: [],
  ticker: "",
  tickerError: undefined,
  tickerRequired: true,
  titleKey: "investment.form.asset.newTitle",
};

function setup(overrides: Partial<AssetModalVM> = {}) {
  const vm = { ...defaultViewModel, ...overrides };
  jest.mocked(useAssetModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<AssetModal />) };
}

export { defaultViewModel, setup };
