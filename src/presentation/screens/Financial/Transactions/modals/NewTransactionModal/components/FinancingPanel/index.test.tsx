import { screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import { useQuery } from "@infrastructure/fetcher";

import { detail, row } from "../../../../../Financing/mocks/financing.mocks";
import FinancingPanel from "./";

jest.mock("@infrastructure/fetcher", () => ({ useQuery: jest.fn() }));
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialFinancingUseCase: { execute: jest.fn() },
    simulateFinancialFinancingUseCase: { execute: jest.fn() },
  },
}));

const simulation = {
  balance: 3000000,
  installments: 23,
  interestSaved: 1,
  lastMonth: "2028-12",
  nextInstallment: 190000,
};
const queryMock = jest.mocked(useQuery);

function given(options: { loaded?: boolean } = {}) {
  queryMock.mockImplementation(((props: {
    cacheKey: string[];
    enabled?: boolean;
  }) => {
    const isSimulation = props.cacheKey.includes("simulate");

    if (isSimulation) {
      return { data: props.enabled === false ? undefined : simulation };
    }

    return {
      data:
        options.loaded === false
          ? undefined
          : {
              financing: detail,
              history: { items: [], nextCursor: null },
              schedule: [row],
            },
    };
  }) as never);
}

beforeEach(() => {
  jest.clearAllMocks();
  given();
});

it("SHOULD split the installment AND tell the paying exactly case", () => {
  render(<FinancingPanel amountCents={219600} financingId="financing-1" />);

  expect(
    screen.getByTestId("financial.transaction.financingPanel"),
  ).toBeOnTheScreen();
  expect(hasText('financial.financing.panel.title {"name":"Car"}')).toBe(true);
  expect(hasText("financial.financing.panel.exact")).toBe(true);
});

it("SHOULD turn the excess into amortization WITH its effect", () => {
  render(<FinancingPanel amountCents={380000} financingId="financing-1" />);

  expect(
    screen.getByText(/financial\.financing\.panel\.extra /),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/financial\.financing\.panel\.extraEffect/),
  ).toBeOnTheScreen();
});

it("SHOULD warn WHEN less than the installment is typed", () => {
  render(<FinancingPanel amountCents={200000} financingId="financing-1" />);

  expect(
    screen.getByText(/financial\.financing\.panel\.short/),
  ).toBeOnTheScreen();
});

it("SHOULD draw nothing WHILE the financing loads", () => {
  given({ loaded: false });
  render(<FinancingPanel amountCents={1} financingId="financing-1" />);

  expect(
    screen.queryByTestId("financial.transaction.financingPanel"),
  ).toBeNull();
});
