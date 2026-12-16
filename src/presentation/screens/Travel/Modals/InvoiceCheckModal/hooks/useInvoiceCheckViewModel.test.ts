import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ConfirmItemsInvalid } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import useInvoiceCheckViewModel from "./useInvoiceCheckViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Financial/hooks/invalidateFinanceData");
jest.mock("@application/useCases", () => ({
  useCases: new Proxy(
    {},
    {
      get: (_target, name) => ({
        execute: jest.fn(),
        uniqueName: String(name),
      }),
    },
  ),
}));

const query = new UseQueryFixture<unknown>();
const mutations: Record<string, UseMutationFixture<unknown, unknown>> = {};

function mutationOf(name: string) {
  mutations[name] ??= new UseMutationFixture<unknown, unknown>();

  return mutations[name];
}
function row(id: string, original: number, paid = false) {
  return {
    date: "2027-03-01",
    description: id,
    fxRate: "6.200000",
    id,
    invoicePaid: paid,
    originalAmount: original,
    originalCurrency: "EUR",
    value: Math.round(original * 6.2),
  };
}
function setup() {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ id: "trip-1", key: "CARD:c:2027-03" });

  return renderHook(() => useInvoiceCheckViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mutations).forEach((name) => delete mutations[name]);
  query.reset().withData({
    averageRate: "6.200000",
    group: { count: 3, key: "CARD:c:2027-03", kind: "CARD", name: "Visa" },
    iofBp: 350,
    rows: [row("a", 8640), row("b", 2800), row("c", 1000, true)],
  });
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      mutationOf(props.cacheKey[0]).build()) as never);
  jest.mocked(invalidateTravel).mockResolvedValue(undefined);
  jest.mocked(invalidateFinanceData).mockResolvedValue(undefined);
});

describe("useInvoiceCheckViewModel (spec 163)", () => {
  it("SHOULD start with the estimates, the remembered IOF AND the live totals", () => {
    const { result } = setup();

    expect(result.current.iofText).toBe("3.50");
    expect(result.current.rate).toBe("6.200000");
    expect(result.current.confirmCount).toBe(3);
    expect(result.current.paidCount).toBe(1);
    expect(result.current.totals.estimated).toBe(53568 + 17360 + 6200);
    expect(result.current.canConfirm).toBe(true);
  });

  it("SHOULD recompute from a typed value, then from the bank rate", () => {
    const { result } = setup();

    act(() => result.current.onRowChange("a", 54259));

    expect(result.current.bases.a).toBe(54259);

    act(() => {
      result.current.onModeChange("RATE");
      result.current.onRateChange("6,28");
    });

    expect(result.current.bases.a).toBe(54259);
    expect(result.current.bases.b).toBe(17584);
    expect(result.current.rateInvalid).toBe(false);

    act(() => result.current.onRateChange("0"));

    expect(result.current.rateInvalid).toBe(true);
    expect(result.current.canConfirm).toBe(false);
  });

  it("SHOULD block an IOF above 20%", () => {
    const { result } = setup();

    act(() => result.current.onIofChange("25"));

    expect(result.current.iofInvalid).toBe(true);
    expect(result.current.canConfirm).toBe(false);
  });

  it("SHOULD send every row: rate or base, and a paid one as accepted", () => {
    const { result } = setup();

    act(() => {
      result.current.onModeChange("RATE");
      result.current.onRateChange("6.28");
    });
    act(() => result.current.onConfirm());

    expect(
      mutationOf("confirmEstimatedAmountsUseCase").value.mutate,
    ).toHaveBeenCalledWith({
      iofBp: 350,
      items: [
        { id: "a", rate: "6.28" },
        { id: "b", rate: "6.28" },
        { accept: true, id: "c" },
      ],
    });
  });

  it("SHOULD accept everything without an IOF after the confirmation", () => {
    const { result } = setup();

    act(() => result.current.onAcceptAllRequest());

    expect(result.current.acceptConfirming).toBe(true);

    act(() => result.current.onAcceptAllConfirm());

    expect(
      mutationOf("confirmEstimatedAmountsUseCase").value.mutate,
    ).toHaveBeenCalledWith({
      iofBp: undefined,
      items: [
        { accept: true, id: "a" },
        { accept: true, id: "b" },
        { accept: true, id: "c" },
      ],
    });
  });

  it("SHOULD remember a changed IOF, reload and close WHEN the confirm succeeds", () => {
    mutationOf("confirmEstimatedAmountsUseCase").withStatus("success");

    const { result } = setup();

    act(() => result.current.onIofChange("4.38"));
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(invalidateFinanceData).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD mark the rows the server refused", () => {
    mutationOf("confirmEstimatedAmountsUseCase").withError(
      new ConfirmItemsInvalid([{ code: "INVOICE_PAID", id: "b" }]) as never,
    );

    const { result } = setup();

    expect(result.current.failed).toEqual(["b"]);
    expect(result.current.saveFailed).toBe(false);
  });
});
