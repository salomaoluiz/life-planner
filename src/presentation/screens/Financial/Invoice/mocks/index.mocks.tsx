import { render, within } from "@tests";

import { useBreakpoint } from "@presentation/theme";
import TransactionUIModel from "@screens/Financial/Transactions/models/TransactionUIModel";

import { InvoiceModal } from "../";
import { makeInvoice } from "../../Transactions/mocks/invoice.mocks";
import { useInvoiceViewModel } from "../hooks";

jest.mock("../hooks");

const defaultViewModel: ReturnType<typeof useInvoiceViewModel> = {
  accountId: undefined,
  accountOptions: [{ label: "Checking", value: "a1" }],
  discarding: undefined,
  errorMessage: undefined,
  formErrorKey: undefined,
  invoice: makeInvoice(),
  isLoading: false,
  isPaying: false,
  isPayOpen: false,
  isResolving: false,
  isSubmitDisabled: true,
  isUndoing: false,
  isUndoOpen: false,
  method: "ACCOUNT",
  onAccountChange: jest.fn(),
  onAddPurchasePress: jest.fn(),
  onClose: jest.fn(),
  onConfirmPress: jest.fn(),
  onCreditPress: jest.fn(),
  onDiscardCancel: jest.fn(),
  onDiscardConfirm: jest.fn(),
  onEarlyPaymentPress: jest.fn(),
  onMethodChange: jest.fn(),
  onPaidOnChange: jest.fn(),
  onPayClose: jest.fn(),
  onPayConfirm: jest.fn(),
  onPayPress: jest.fn(),
  onProjectedDiscard: jest.fn(),
  onProjectedMove: jest.fn(),
  onProjectedPress: jest.fn(),
  onPurchasePress: jest.fn(),
  onRefundPress: jest.fn(),
  onRetry: jest.fn(),
  onSplitEdit: jest.fn(),
  onUndoCancel: jest.fn(),
  onUndoConfirm: jest.fn(),
  onUndoPress: jest.fn(),
  paidOn: new Date(2026, 10, 5),
  projected: [] as TransactionUIModel[],
  projectedPurchases: [] as ReturnType<
    typeof makeInvoice
  >["projectedPurchases"],
};

function setup(
  overrides: Partial<typeof defaultViewModel> = {},
  breakpoint: "compact" | "expanded" | "medium" = "compact",
) {
  jest.mocked(useBreakpoint).mockReturnValue(breakpoint);
  const viewModel = { ...defaultViewModel, ...overrides };
  jest.mocked(useInvoiceViewModel).mockReturnValue(viewModel);
  render(<InvoiceModal />);

  return viewModel;
}

beforeEach(() => {
  jest.clearAllMocks();
});

export { defaultViewModel, setup, within };
