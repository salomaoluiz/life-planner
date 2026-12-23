import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";

import { detail, fixedDetail, row } from "../../../mocks/financing.mocks";
import useFinancingActionsViewModel from "./useFinancingActionsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ closeModal: jest.fn(), openModal: jest.fn() }),
}));
jest.mock("@screens/Financial/hooks/invalidateFinanceData", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    adjustFinancialFinancingBalanceUseCase: {
      execute: jest.fn(),
      uniqueName: "adjust",
    },
    amortizeFinancialFinancingUseCase: {
      execute: jest.fn(),
      uniqueName: "amortize",
    },
    changeFinancialFinancingTermUseCase: {
      execute: jest.fn(),
      uniqueName: "term",
    },
    getFinancialAccountsUseCase: { execute: jest.fn() },
    getFinancialFinancingUseCase: { execute: jest.fn() },
    previewFinancialFinancingUseCase: { execute: jest.fn() },
    simulateFinancialFinancingUseCase: { execute: jest.fn() },
  },
}));

const mutations: Record<string, { mutate: jest.Mock; status: string }> = {};
const account = {
  currency: "BRL",
  id: "account-2",
  name: "Savings",
  ownerId: "owner-1",
  status: "ACTIVE",
};

function given(financing: unknown = detail) {
  jest.mocked(useOwnerScopedQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey.includes("accounts")
      ? [account]
      : financing && {
          financing,
          history: { items: [], nextCursor: null },
          schedule: [row],
        },
  })) as never);
  jest.mocked(useQuery).mockReturnValue({
    data: {
      balance: 1,
      installments: 2,
      interestSaved: 3,
      lastMonth: "2028-12",
      nextInstallment: 4,
    },
  } as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    const key = props.cacheKey[0];

    mutations[key] ??= { mutate: jest.fn(), status: "idle" };

    return { ...mutations[key], error: null, isFetching: false };
  }) as never);
}

function setup(params: Record<string, string> = { id: "financing-1" }) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params as never);

  return renderHook(() => useFinancingActionsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mutations).forEach((key) => delete mutations[key]);
  given();
  void useCases;
});

it("SHOULD open on the tab of the params AND default the amount, mode AND account", () => {
  const { result } = setup({
    amount: "500000",
    id: "financing-1",
    mode: "REDUCE_TERM",
    tab: "term",
  });

  expect(result.current.tab).toBe("term");
  expect(result.current.amountCents).toBe(500000);
  expect(result.current.mode).toBe("REDUCE_TERM");
  expect(result.current.accountId).toBe("account-1");
  expect(result.current.accountOptions).toEqual([
    { label: "Savings", value: "account-2" },
  ]);
  expect(setup({ id: "f", tab: "bogus" }).result.current.tab).toBe("amortize");
});

it("SHOULD submit an amortization with the chosen account, amount, mode AND date", () => {
  const { result } = setup();

  act(() => {
    result.current.onAccount("account-2");
    result.current.onAmount(250000);
    result.current.onMode("REDUCE_TERM");
  });
  act(() => result.current.onSubmit());

  expect(mutations.amortize.mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      accountId: "account-2",
      amount: 250000,
      id: "financing-1",
      mode: "REDUCE_TERM",
    }),
  );
});

it("SHOULD refuse a future date AND an empty amount without a request", () => {
  const { result } = setup();

  act(() => result.current.onDate("2999-01-01"));
  act(() => result.current.onSubmit());
  expect(result.current.dateError).toBe(
    "financial.financing.actions.futureDate",
  );
  expect(mutations.amortize.mutate).not.toHaveBeenCalled();

  act(() => {
    result.current.onDate(result.current.today);
    result.current.onAmount(0);
  });
  act(() => result.current.onSubmit());
  expect(mutations.amortize.mutate).not.toHaveBeenCalled();
});

it("SHOULD submit the balance adjustment AND show its effect", () => {
  const { result } = setup({ id: "financing-1", tab: "adjust" });

  act(() => result.current.onBalance(3850000));

  expect(result.current.effects).toEqual([
    { key: "afterBalance", now: 3850000, was: detail.balance },
  ]);
  act(() => result.current.onSubmit());
  expect(mutations.adjust.mutate).toHaveBeenCalledWith(
    expect.objectContaining({ balance: 3850000, id: "financing-1" }),
  );

  act(() => result.current.onDate("2999-01-01"));
  act(() => result.current.onSubmit());
  expect(mutations.adjust.mutate).toHaveBeenCalledTimes(1);
});

it("SHOULD validate AND submit the new number of installments with its effects", () => {
  const { result } = setup({ id: "financing-1", tab: "term" });

  act(() => result.current.onInstallments("110"));
  expect(result.current.effects[0]).toMatchObject({ key: "afterLast" });
  act(() => result.current.onSubmit());
  expect(mutations.term.mutate).toHaveBeenCalledWith(
    expect.objectContaining({ installments: 110 }),
  );

  act(() => result.current.onInstallments("601"));
  act(() => result.current.onSubmit());
  expect(result.current.termError).toBe(true);
  expect(mutations.term.mutate).toHaveBeenCalledTimes(1);
  expect(result.current.effects[0]).toMatchObject({ month: undefined });
});

it("SHOULD switch tabs, report a paid off financing AND wait for the financing to load", () => {
  const { result } = setup();

  act(() => result.current.onTab("adjust"));
  expect(result.current.tab).toBe("adjust");

  given({ ...detail, next: null });
  expect(setup().result.current.isPaidOff).toBe(true);
  expect(setup().result.current.effects).toEqual([]);

  given(null);
  const loading = setup().result.current;

  expect(loading.isLoading).toBe(true);
  act(() => loading.onSubmit());
});

describe("spec 171", () => {
  it("SHOULD default a fixed installment financing to reduce term AND to defining by the amount", () => {
    given(fixedDetail);
    const { result } = setup();

    expect(result.current.isFixed).toBe(true);
    expect(result.current.mode).toBe("REDUCE_TERM");
    expect(result.current.termOption).toBe("amount");
    expect(result.current.installmentAmountCents).toBe(300000);
    expect(
      setup({ id: "f", mode: "REDUCE_INSTALLMENT" }).result.current.mode,
    ).toBe("REDUCE_INSTALLMENT");
  });

  it("SHOULD submit the new installment amount AND show its effects AND the interest it changes", () => {
    given(fixedDetail);
    jest.mocked(useQuery).mockReturnValue({
      data: {
        amortizationFirst: 142130,
        belowMinimum: false,
        installments: 80,
        interestTotal: 800000,
        lastMonth: "2033-08",
        minimumInstallment: 157871,
      },
    } as never);
    const { result } = setup({ id: "financing-1", tab: "term" });

    act(() => result.current.onInstallmentAmount(350000));

    expect(result.current.effects.map((effect) => effect.key)).toEqual([
      "afterInstallment",
      "afterAmortization",
      "afterRemaining",
    ]);
    expect(result.current.effects[2]).toMatchObject({
      count: 80,
      month: "2033-08",
    });
    expect(result.current.interestDelta).toBe(
      fixedDetail.interestToPay - 800000,
    );
    act(() => result.current.onSubmit());
    expect(mutations.term.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "financing-1", installmentAmount: 350000 }),
    );
  });

  it("SHOULD NOT submit an amount below the minimum", () => {
    given(fixedDetail);
    jest.mocked(useQuery).mockReturnValue({
      data: { belowMinimum: true, minimumInstallment: 157871 },
    } as never);
    const { result } = setup({ id: "financing-1", tab: "term" });

    act(() => result.current.onInstallmentAmount(157870));
    act(() => result.current.onSubmit());

    expect(result.current.termMinimumError).toBe(true);
    expect(result.current.termMinimumInstallment).toBe(157871);
    expect(mutations.term.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD change the financing to SAC by the number of installments OR by the monthly amortization", () => {
    given(fixedDetail);
    const { result } = setup({ id: "financing-1", tab: "term" });

    act(() => {
      result.current.onTermOption("installments");
      result.current.onInstallments("60");
    });
    act(() => result.current.onSubmit());
    expect(mutations.term.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ installments: 60 }),
    );

    act(() => {
      result.current.onTermOption("amortization");
      result.current.onTermAmortization(250000);
    });
    expect(result.current.effects.map((effect) => effect.key)).toEqual([
      "afterLast",
      "afterInstallment",
    ]);
    act(() => result.current.onSubmit());
    expect(mutations.term.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ monthlyAmortization: 250000 }),
    );
  });
});
