import { screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import { useQuery } from "@infrastructure/fetcher";

import {
  detail,
  fixedDetail,
  row,
} from "../../../../../Financing/mocks/financing.mocks";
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
  installmentAmount: null,
  installments: 23,
  interestSaved: 1,
  lastMonth: "2028-12",
  nextAmortization: 150000,
  nextInstallment: 190000,
};
const queryMock = jest.mocked(useQuery);

function given(options: { financing?: typeof detail; loaded?: boolean } = {}) {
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
              financing: options.financing ?? detail,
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

describe("spec 171", () => {
  const fixedRow = {
    ...row,
    amortization: 142130,
    installment: 300000,
    interest: 149140,
    month: "2027-01",
  };

  function givenFixed() {
    queryMock.mockImplementation(((props: {
      cacheKey: string[];
      enabled?: boolean;
    }) =>
      props.cacheKey.includes("simulate")
        ? {
            data:
              props.enabled === false
                ? undefined
                : {
                    ...simulation,
                    nextAmortization: 143736,
                    nextInstallment: 300000,
                  },
          }
        : {
            data: {
              financing: { ...fixedDetail, next: fixedRow },
              history: { items: [], nextCursor: null },
              schedule: [fixedRow],
            },
          }) as never);
  }

  it("SHOULD tell the extra becomes amortization of the next month WHEN more than the fixed installment is typed", () => {
    givenFixed();
    render(<FinancingPanel amountCents={350000} financingId="financing-1" />);

    expect(
      screen.getByText(/financial\.financing\.panel\.extraFixed/),
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(/financial\.financing\.panel\.extra /),
    ).toBeNull();
  });

  it("SHOULD tell interest and fees are paid first WHEN less than the fixed installment is typed", () => {
    givenFixed();
    render(<FinancingPanel amountCents={250000} financingId="financing-1" />);

    expect(
      screen.getByText(/financial\.financing\.panel\.shortFixed/),
    ).toBeOnTheScreen();
    expect(
      screen.queryByText(/financial\.financing\.panel\.short /),
    ).toBeNull();
  });

  it("SHOULD show nothing extra WHEN the exact fixed installment is typed", () => {
    givenFixed();
    render(<FinancingPanel amountCents={300000} financingId="financing-1" />);

    expect(hasText("financial.financing.panel.exact")).toBe(true);
    expect(screen.queryByText(/panel\.extraFixed/)).toBeNull();
  });
});
