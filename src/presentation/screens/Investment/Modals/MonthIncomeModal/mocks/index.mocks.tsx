import { render } from "@tests";

import {
  InvestmentAssetClass,
  InvestmentIncomeStatus,
} from "@domain/entities/investment/enums";
import { makeIncome } from "@screens/Investment/mocks/fixtures";

import MonthIncomeModal from "../";
import { MonthIncomeModalVM, useMonthIncomeModalViewModel } from "../hooks";
import MonthIncomeUIModel from "../models/MonthIncomeUIModel";

jest.mock("../hooks");

const TODAY = "2026-12-10";

const model = new MonthIncomeUIModel(
  [
    makeIncome({
      id: "late-1",
      netAmount: 11000,
      paymentDate: "2026-12-05",
      seriesId: "series-1",
      status: InvestmentIncomeStatus.PLANNED,
    }),
    makeIncome({
      assetId: "asset-2",
      id: "soon-1",
      netAmount: 24000,
      paymentDate: "2026-12-18",
      status: InvestmentIncomeStatus.PLANNED,
    }),
    makeIncome({
      id: "done-1",
      netAmount: 12000,
      paymentDate: "2026-12-01",
      status: InvestmentIncomeStatus.RECEIVED,
    }),
  ],
  [
    {
      assetClass: InvestmentAssetClass.BR_REIT,
      id: "asset-1",
      name: "Fund",
      ticker: "HGLG11",
    },
    {
      assetClass: InvestmentAssetClass.BR_STOCK,
      id: "asset-2",
      name: "Itausa",
      ticker: "ITSA4",
    },
  ],
  TODAY,
  "en-US",
);

const defaultViewModel: MonthIncomeModalVM = {
  isError: false,
  isLoading: false,
  model,
  monthName: "December",
  onClose: jest.fn(),
  onConfirm: jest.fn(),
  onOpenInvestments: jest.fn(),
  onRetry: jest.fn(),
  onRowPress: jest.fn(),
  totals: {
    plannedCents: 35000,
    progress: 12000 / 47000,
    receivedCents: 12000,
    totalCents: 47000,
  },
};

function setup(overrides: Partial<MonthIncomeModalVM> = {}) {
  const vm = { ...defaultViewModel, ...overrides };
  jest.mocked(useMonthIncomeModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<MonthIncomeModal />) };
}

export { defaultViewModel, setup };
