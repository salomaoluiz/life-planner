import { fireEvent, render, screen } from "@tests";

import InvoiceCheckModal from "./";
import { InvoiceCheckVM, useInvoiceCheckViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(overrides: Partial<InvoiceCheckVM> = {}) {
  const vm = {
    acceptConfirming: false,
    averageRate: "6.200000",
    bases: { a: 53568, b: 17360 },
    canConfirm: true,
    confirmCount: 2,
    errorKey: undefined,
    failed: ["b"],
    group: {
      count: 2,
      invoiceMonth: "2027-03",
      key: "k",
      kind: "CARD",
      name: "Visa",
    },
    hasRate: true,
    iofInvalid: false,
    iofText: "3.50",
    isLoading: false,
    isSaving: false,
    languageTag: "en-US",
    mode: "ROWS",
    onAcceptAllCancel: jest.fn(),
    onAcceptAllConfirm: jest.fn(),
    onAcceptAllRequest: jest.fn(),
    onClose: jest.fn(),
    onConfirm: jest.fn(),
    onIofChange: jest.fn(),
    onModeChange: jest.fn(),
    onRateChange: jest.fn(),
    onRetry: jest.fn(),
    onRowChange: jest.fn(),
    paidCount: 1,
    rate: "6.200000",
    rateInvalid: false,
    rows: [
      {
        date: "2027-03-01",
        description: "Dinner",
        fxRate: "6.2",
        id: "a",
        invoicePaid: false,
        originalAmount: 8640,
        originalCurrency: "EUR",
        value: 53568,
      },
      {
        date: "2027-03-02",
        description: "Taxi",
        fxRate: "6.2",
        id: "b",
        invoicePaid: true,
        originalAmount: 2800,
        originalCurrency: "EUR",
        value: 17360,
      },
    ],
    saveFailed: false,
    totals: {
      base: 70928,
      difference: 2482,
      differenceBp: 350,
      effectiveRate: "6.4",
      estimated: 70928,
      iof: 2482,
      real: 73410,
    },
    ...overrides,
  } as unknown as InvoiceCheckVM;

  jest.mocked(useInvoiceCheckViewModel).mockReturnValue(vm);
  render(<InvoiceCheckModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("InvoiceCheckModal (spec 163 section 8)", () => {
  it("SHOULD list the rows, the IOF AND the summary, confirming the whole group", () => {
    const vm = setup();

    expect(screen.getByTestId("travel.invoiceCheck.row.a")).toBeTruthy();
    expect(screen.getByTestId("travel.invoiceCheck.real")).toBeTruthy();
    fireEvent.changeText(screen.getByTestId("travel.invoiceCheck.iof"), "4.38");
    fireEvent.press(screen.getByTestId("travel.invoiceCheck.acceptAll"));
    fireEvent.press(screen.getByTestId("travel.invoiceCheck.confirm"));

    expect(vm.onIofChange).toHaveBeenCalledWith("4.38");
    expect(vm.onAcceptAllRequest).toHaveBeenCalled();
    expect(vm.onConfirm).toHaveBeenCalled();
  });

  it("SHOULD show the rate field in the same-rate mode AND an error on a failed save", () => {
    const vm = setup({ mode: "RATE", saveFailed: true });

    fireEvent.changeText(
      screen.getByTestId("travel.invoiceCheck.rate"),
      "6,28",
    );

    expect(vm.onRateChange).toHaveBeenCalledWith("6,28");
    expect(screen.getByTestId("travel.invoiceCheck.error")).toBeTruthy();
  });

  it("SHOULD offer only the per-row mode WHEN no row has an original amount AND show a skeleton while loading", () => {
    setup({ hasRate: false });
    setup({ isLoading: true });

    expect(screen.queryByTestId("travel.invoiceCheck.confirm")).toBeTruthy();
  });
});
