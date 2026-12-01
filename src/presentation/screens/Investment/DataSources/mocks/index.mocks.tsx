import { render } from "@tests";

import {
  InvestmentDataProvider,
  InvestmentDataSources,
} from "@domain/entities/investment/InvestmentEntities";

import InvestmentDataSourcesScreen from "../";
import { DataSourcesVM, useDataSourcesViewModel } from "../hooks";

jest.mock("../hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function provider(
  overrides: Partial<InvestmentDataProvider> = {},
): InvestmentDataProvider {
  return {
    calls: 412,
    jobSharePercent: null,
    lastError: null,
    lastErrorAt: null,
    lastSuccessAt: "2026-11-30T16:05:00.000Z",
    limit: null,
    official: false,
    provider: "YAHOO",
    serves: ["QUOTE_INTRADAY", "INCOME"],
    status: "ACTIVE",
    ...overrides,
  };
}

const sources: InvestmentDataSources = {
  kinds: [
    {
      chain: ["YAHOO", "BRAPI"],
      kind: "QUOTE_INTRADAY",
      lastAnsweredAt: "2026-11-30T16:05:00.000Z",
      lastProvider: "YAHOO",
      market: "B3",
    },
    {
      chain: ["AWESOMEAPI", "PTAX"],
      kind: "FX",
      lastAnsweredAt: null,
      lastProvider: null,
      market: "FX",
    },
  ],
  month: "2026-11",
  providers: [
    provider({
      calls: 870,
      jobSharePercent: 85,
      limit: 1000,
      official: true,
      provider: "BRAPI",
      status: "RESERVED",
    }),
    provider(),
    provider({ calls: 0, official: true, provider: "PTAX", status: "STANDBY" }),
  ],
  resetsOn: "2026-12-01",
};

const handlers = {
  onRetry: jest.fn(),
  onTest: jest.fn(),
};

function setup(overrides: Partial<DataSourcesVM> = {}) {
  jest.mocked(useDataSourcesViewModel).mockReturnValue(viewModel(overrides));

  return render(<InvestmentDataSourcesScreen />);
}

function viewModel(overrides: Partial<DataSourcesVM> = {}): DataSourcesVM {
  return {
    ...handlers,
    banner: { key: "reserved", params: { date: "01/12", percent: "87" } },
    chainRows: [
      {
        key: "QUOTE_INTRADAY_B3",
        label: "B3 quote",
        last: "Yahoo · 13:05",
        order: "Yahoo → Brapi",
      },
      { key: "FX_FX", label: "FX", last: null, order: "AwesomeAPI → PTAX" },
    ],
    data: sources,
    isError: false,
    isLoading: false,
    monthLine: "November 2026 · renews on 01/12",
    now: new Date("2026-11-30T18:00:00.000Z"),
    outcomes: {},
    providerName: (name: string) => name,
    testing: null,
    ...overrides,
  };
}

export { handlers, provider, setup, sources };
