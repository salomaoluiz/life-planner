import { render } from "@tests";

import { InvestmentMarketIndexes } from "@domain/entities/investment/InvestmentEntities";

import InvestmentSettings from "../";
import {
  InvestmentSettingsVM,
  ReinvestmentSettingsVM,
  useInvestmentSettingsViewModel,
} from "../hooks";
import { ReinvestmentOwnerItem } from "../models/reinvestmentModel";

jest.mock("../hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const indexes: InvestmentMarketIndexes = {
  cdi: {
    annual: "14.90",
    daily: "0.05513100",
    date: "2026-11-11",
    followers: 4,
    lastChangeDate: "2026-06-18",
    stale: false,
  },
  fx: [{ pair: "USD-BRL", quotedAt: "2026-11-12T11:05:00Z", rate: "5.350000" }],
  ipca: {
    accumulated12m: "4.68",
    expected12m: "4.20",
    expectedDate: "2026-11-11",
    followers: 1,
    month: "2026-10",
    monthly: "0.32",
    stale: false,
  },
  lastSuccessAt: "2026-11-12T13:10:00.000Z",
  selic: {
    daily: "0.05546000",
    date: "2026-11-11",
    followers: 0,
    lastChangeDate: "2026-06-18",
    stale: false,
    target: "15.00",
  },
};

const reinvestmentOwners: ReinvestmentOwnerItem[] = [
  {
    accountId: "account-1",
    accounts: [{ id: "account-1", name: "Checking" }],
    canCreateCategory: false,
    categoryId: "category-1",
    categoryNodes: [
      {
        color: "#1D4ED8",
        icon: "cart-outline",
        id: "category-1",
        name: "Reinvestment",
      },
      {
        color: "#15803D",
        icon: "cash",
        id: "cat-2",
        name: "Brokerage",
      },
    ],
    disabled: false,
    enabled: true,
    isLoading: false,
    missingFxCount: 0,
    ownerId: "user-id",
    ownerKindKey: "investment.settings.reinvestment.kind.personal",
    ownerName: "Test User",
    previewAmountText: "R$ 300.00",
    previewReceivedText: "R$ 280.30",
    readOnly: false,
  },
  {
    accountId: null,
    accounts: [],
    canCreateCategory: true,
    categoryId: null,
    categoryNodes: [],
    disabled: false,
    enabled: false,
    isLoading: false,
    missingFxCount: 0,
    ownerId: "family-1",
    ownerKindKey: "investment.settings.reinvestment.kind.family",
    ownerName: "Silva",
    previewAmountText: "R$ 500.00",
    previewReceivedText: "R$ 472.10",
    readOnly: false,
  },
  {
    accountId: null,
    accounts: [],
    canCreateCategory: false,
    categoryId: null,
    categoryNodes: [],
    disabled: true,
    enabled: false,
    isLoading: false,
    missingFxCount: 0,
    ownerId: "family-old",
    ownerKindKey: "investment.settings.reinvestment.kind.family",
    ownerName: "Old Family",
    previewAmountText: "R$ 0.00",
    previewReceivedText: "R$ 0.00",
    readOnly: true,
  },
];

const handlers = {
  onAccountChange: jest.fn(),
  onCategoryChange: jest.fn(),
  onCreateCategory: jest.fn(),
  onOpenHistory: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onToastHide: jest.fn(),
  onToggle: jest.fn(),
};

function reinvestmentViewModel(
  overrides: Partial<ReinvestmentSettingsVM> = {},
): ReinvestmentSettingsVM {
  return {
    isError: false,
    isLoading: false,
    onAccountChange: handlers.onAccountChange,
    onCategoryChange: handlers.onCategoryChange,
    onCreateCategory: handlers.onCreateCategory,
    onRetry: handlers.onRetry,
    onToastHide: handlers.onToastHide,
    onToggle: handlers.onToggle,
    owners: reinvestmentOwners,
    toast: undefined,
    ...overrides,
  };
}

function setup(overrides: Partial<InvestmentSettingsVM> = {}) {
  jest
    .mocked(useInvestmentSettingsViewModel)
    .mockReturnValue(viewModel(overrides));

  return render(<InvestmentSettings />);
}

function viewModel(
  overrides: Partial<InvestmentSettingsVM> = {},
): InvestmentSettingsVM {
  return {
    ...handlers,
    data: indexes,
    isEmpty: false,
    isError: false,
    isLoading: false,
    notice: null,
    refreshing: false,
    reinvestment: reinvestmentViewModel(),
    toastVisible: false,
    updated: {
      key: "investment.settings.when.today",
      params: { time: "19:05" },
    },
    ...overrides,
  };
}

export { handlers, indexes, reinvestmentOwners, reinvestmentViewModel, setup };
