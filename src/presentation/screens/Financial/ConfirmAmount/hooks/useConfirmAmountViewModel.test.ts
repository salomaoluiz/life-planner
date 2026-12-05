import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import useConfirmAmountViewModel from "./useConfirmAmountViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Financial/hooks/invalidateFinanceData");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({ useLocaleTag: () => "pt-BR" }));
jest.mock("@application/useCases", () => ({
  useCases: {
    confirmTransactionAmountUseCase: { execute: jest.fn(), uniqueName: "c" },
  },
}));

const confirm = new UseMutationFixture<unknown, unknown>();

function setup() {
  return renderHook(() => useConfirmAmountViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  confirm.reset();
  jest.mocked(useMutation).mockImplementation((() => confirm.build()) as never);
  jest.mocked(useLocalSearchParams).mockReturnValue({
    date: "2027-04-14",
    description: "Jantar em Alfama",
    estimatedCents: "23575",
    fxRate: "6.123400",
    id: "tx-1",
    originalAmount: "3850",
    originalCurrency: "EUR",
    sourceName: "Cartão Família",
  });
});

describe("useConfirmAmountViewModel (spec 145 rule 17, 18)", () => {
  it("SHOULD start from the estimate AND describe how it was entered", () => {
    const { result } = setup();

    expect(result.current).toMatchObject({
      amountCents: 23575,
      description: "Jantar em Alfama",
      estimatedCents: 23575,
      originalAmount: 3850,
      originalCurrency: "EUR",
      rate: "6,1234",
    });
    expect(result.current.difference).toEqual({ cents: 0, percent: 0 });
  });

  it("SHOULD show the difference AND the effective rate for the real amount (R$ 248,10 = +5,2%, 6,4442 per EUR)", () => {
    const { result } = setup();

    act(() => result.current.onAmountChange(24810));

    expect(result.current.difference).toEqual({ cents: 1235, percent: 5.2 });
    expect(result.current.effectiveRate).toBe("6.4442");
  });

  it("SHOULD confirm with the real amount in cents", () => {
    const { result } = setup();

    act(() => result.current.onAmountChange(24810));
    act(() => result.current.onConfirm());

    expect(confirm.value.mutate).toHaveBeenCalledWith({
      id: "tx-1",
      value: 24810,
    });
  });

  it("SHOULD not confirm a zero amount AND show the amount error", () => {
    const { result } = setup();

    act(() => result.current.onAmountChange(0));
    act(() => result.current.onConfirm());

    expect(confirm.value.mutate).not.toHaveBeenCalled();
    expect(result.current.amountError).toBe(
      "financial.confirmAmount.errors.amount",
    );
    expect(result.current.effectiveRate).toBeUndefined();
  });

  it("SHOULD refresh the finance and travel data AND close WHEN it succeeds", () => {
    const { rerender } = setup();

    confirm.reset().withStatus("success");
    rerender({});

    expect(invalidateFinanceData).toHaveBeenCalled();
    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD close on demand", () => {
    const { result } = setup();

    act(() => result.current.onClose());

    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});
