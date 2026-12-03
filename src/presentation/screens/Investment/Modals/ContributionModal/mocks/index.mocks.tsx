import { render } from "@tests";

import ContributionModal from "../";
import { ContributionModalVM, useContributionModalViewModel } from "../hooks";

jest.mock("../hooks");

const defaultViewModel: ContributionModalVM = {
  after: [
    {
      afterBp: 2754,
      assetClass: "BR_REIT" as never,
      currentBp: 2400,
      targetBp: 3000,
    },
  ],
  amountError: false,
  amountText: "10000,00",
  blocks: [
    {
      amountCents: 700000,
      assetClass: "BR_REIT" as never,
      assetId: "asset-xplg",
      kind: "ASSET",
      reason: {
        assetGapCents: 695500,
        classCurrentBp: 2400,
        classTargetBp: 3000,
      },
      score: 9,
      ticker: "XPLG11",
      unitPrice: { asOf: "2026-12-02", currency: "BRL", value: "105.40" },
    },
    {
      amountCents: 300000,
      amountUsd: "555.56",
      assetClass: "FOREIGN_STOCK" as never,
      assetId: "asset-qqq",
      fxRate: "5.40",
      kind: "ASSET",
      reason: {
        assetGapCents: 280000,
        classCurrentBp: 1800,
        classTargetBp: 2000,
      },
      score: 6,
      ticker: "QQQ",
      unitPrice: { asOf: "2026-12-02", currency: "USD", value: "500.00" },
    },
  ],
  hasAmount: true,
  isLoading: false,
  isNotFound: false,
  isUnavailable: false,
  max: 2,
  maxChoices: [1, 2, 3],
  minBlockError: false,
  minBlockText: "500,00",
  notices: [],
  onAmountChange: jest.fn(),
  onClose: jest.fn(),
  onExisting: jest.fn(),
  onMaxChange: jest.fn(),
  onMinBlockChange: jest.fn(),
  onNewTitle: jest.fn(),
  onRecord: jest.fn(),
  stale: false,
};

function setup(overrides: Partial<ContributionModalVM> = {}) {
  const vm = { ...defaultViewModel, ...overrides };
  jest.mocked(useContributionModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<ContributionModal />) };
}

export { defaultViewModel, setup };
