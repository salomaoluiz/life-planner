import { fireEvent, render, screen, within } from "@tests";

import { RecurrenceHasPaidOccurrences } from "@domain/entities/errors";
import { RecurrenceFrequency } from "@domain/entities/financial/RecurrenceEntity";
import { TransactionType } from "@domain/entities/financial/TransactionEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import { useBreakpoint } from "@presentation/theme";
import type { InvoiceOption } from "@screens/Financial/models/invoiceOptions";

import NewTransactionModal from "../";
import { useNewTransactionViewModel } from "../hooks";

jest.mock("../hooks");

const defaultViewModel: ReturnType<typeof useNewTransactionViewModel> = {
  accountError: undefined,
  accountOptions: [{ label: "Checking", value: "a1" }],
  amountCents: 0,
  amountError: undefined,
  amountFixedHint: false,
  amountInputRef: { current: null },
  bookingTitle: undefined,
  canRefund: false,
  canSaveAndNew: true,
  cardError: undefined,
  cardOptions: [{ label: "Main ••1234", value: "c1" }],
  categoryError: undefined,
  categoryNodes: [{ color: "#F59E0B", icon: "cart", id: "food", name: "Food" }],
  currency: "BRL",
  date: new Date(2026, 9, 5),
  dateError: undefined,
  dateLabelKey: "financial.transactions.form.date" as TranslationKeys,
  description: "",
  descriptionError: undefined,
  descriptionSuggestions: [],
  financingPanel: undefined,
  formErrorKey: undefined,
  hasCards: true,
  hasNoAccounts: false,
  hasNoCards: false,
  hasNoCategories: false,
  inboxBanner: undefined,
  installments: {
    count: 2,
    countText: "2",
    enabled: false,
    error: undefined,
    preview: undefined,
    range: undefined,
    visible: false,
  },
  invoiceField: undefined as
    | undefined
    | {
        computedMonth: string;
        options: InvoiceOption[];
        value: string;
      },
  invoiceHint: undefined,
  invoiceMonthLabelDate: undefined,
  isAmountEstimated: false,
  isBlocking: false,
  isDeleteDialogOpen: false,
  isDeleting: false,
  isDiscardDialogOpen: false,
  isEditing: false,
  isInvoicePaid: false,
  isLoading: false,
  isNotFound: false,
  isSaved: false,
  isSaveDisabled: false,
  isSaving: false,
  isSavingNext: false,
  managed: undefined as
    | undefined
    | {
        isOpenOccurrence: boolean;
        onEditInRoutine: () => void;
        onSkipInRoutine: () => void;
        routineName: string;
      },
  mostUsedCategoryIds: ["food"],
  notes: "",
  onAccountChange: jest.fn(),
  onAmountChange: jest.fn(),
  onCardChange: jest.fn(),
  onCategorySelect: jest.fn(),
  onClose: jest.fn(),
  onCreateAccountPress: jest.fn(),
  onCreateCategoryPress: jest.fn(),
  onDateChange: jest.fn(),
  onDeleteCancel: jest.fn(),
  onDeleteConfirm: jest.fn(),
  onDeletePress: jest.fn(),
  onDescriptionChange: jest.fn(),
  onDescriptionSelect: jest.fn(),
  onDiscardCancel: jest.fn(),
  onDiscardConfirm: jest.fn(),
  onInstallmentsCountChange: jest.fn(),
  onInstallmentsToggle: jest.fn(),
  onInvoiceChange: jest.fn(),
  onInvoiceReset: jest.fn(),
  onNotesChange: jest.fn(),
  onOwnerChange: jest.fn(),
  onPaidChange: jest.fn(),
  onPayWithChange: jest.fn(),
  onProjectedToggle: jest.fn(),
  onRecurrenceDeleteCancel: jest.fn(),
  onRecurrenceDeleteConfirm: jest.fn(),
  onRecurrenceDeletePaidConfirm: jest.fn(),
  onRecurrenceDeletePress: jest.fn(),
  onRecurrenceDeleteScopeChange: jest.fn(),
  onRefundPress: jest.fn(),
  onRepeatEndChange: jest.fn(),
  onRepeatFrequencyChange: jest.fn(),
  onRepeatToggle: jest.fn(),
  onSave: jest.fn(),
  onSaveAndNew: jest.fn(),
  onSavedHide: jest.fn(),
  onScopeChange: jest.fn(),
  onSplit: jest.fn(),
  onTagsChange: jest.fn(),
  onTypeChange: jest.fn(),
  overLimitCents: 0,
  ownerChoices: [{ label: "Personal", labelKey: undefined, value: "user-id" }],
  ownerId: "user-id",
  paid: true,
  paidConflict: undefined as RecurrenceHasPaidOccurrences | undefined,
  paidHelpKey: "financial.transactions.form.paidHelpCreate" as TranslationKeys,
  paidHintKey: undefined as TranslationKeys | undefined,
  paidLabelKey: "financial.transactions.form.paid" as TranslationKeys,
  payWith: "ACCOUNT" as "ACCOUNT" | "CARD",
  projected: { on: false, visible: false },
  recurrence: {
    deleteScope: "ONLY_THIS" as "ALL" | "ONLY_THIS" | "THIS_AND_NEXT",
    endError: undefined as TranslationKeys | undefined,
    endHelperKey: undefined as TranslationKeys | undefined,
    frequencyHelperKey: undefined as TranslationKeys | undefined,
    initialFrequency: undefined as RecurrenceFrequency | undefined,
    isAllDeleteOpen: false,
    isEndLocked: false,
    isFrequencyLocked: false,
    isRecurring: false,
    isRepeatToggleVisible: true,
    scope: "ONLY_THIS" as "ALL" | "ONLY_THIS" | "THIS_AND_NEXT",
  },
  repeatEnd: undefined as Date | undefined,
  repeatFrequency: { interval: 1, unit: "MONTH" } as RecurrenceFrequency,
  repeatOn: false,
  routineLine: undefined as
    | undefined
    | {
        date: string;
        routineId: string;
        routineName: string;
        taskName: string | undefined;
      },
  saveLabelKey: "financial.transactions.form.saveExpense",
  scopeLocks: undefined as
    | undefined
    | {
        account: boolean;
        accountHelperKey: TranslationKeys | undefined;
        date: boolean;
        dateHelperKey: TranslationKeys | undefined;
        paid: boolean;
      },
  selectedAccountId: "a1",
  selectedCardId: undefined,
  selectedCategoryId: undefined,
  showNotes: true,
  showPaid: true,
  tags: [],
  tagSuggestions: [],
  titleKey: "financial.transactions.form.newTitle",
  tripField: {
    field: {
      canPick: false,
      isCleared: false,
      isLocked: false,
      modeTrips: [],
      name: "",
      onClear: jest.fn(),
      onPick: jest.fn(),
      onRestore: jest.fn(),
      restoreName: "",
      showBadge: false,
      visible: false,
    },
    local: {
      amountCents: 0,
      currency: "EUR" as const,
      hasRateError: false,
      isFilled: false,
      isLoadingRate: false,
      onAmountChange: jest.fn(),
      onRateChange: jest.fn(),
      payload: undefined,
      rateDate: "2027-04-14",
      rateInvalid: false,
      rateText: "",
      valueCents: undefined,
      visible: false,
    },
    tripCurrency: undefined,
    tripId: undefined,
    tripName: undefined,
    walletAccountIds: [],
  },
  tripName: undefined,
  type: TransactionType.EXPENSE,
  typeOptions: [
    { labelKey: "financial.common.expense", value: TransactionType.EXPENSE },
    { labelKey: "financial.common.income", value: TransactionType.INCOME },
  ],
  typeTone: "expense",
};

function setup(
  overrides: Partial<typeof defaultViewModel> = {},
  breakpoint: "compact" | "expanded" | "medium" = "compact",
) {
  jest.mocked(useBreakpoint).mockReturnValue(breakpoint);
  const viewModel = { ...defaultViewModel, ...overrides };
  jest.mocked(useNewTransactionViewModel).mockReturnValue(viewModel);
  render(<NewTransactionModal />);

  return viewModel;
}

beforeEach(() => {
  jest.clearAllMocks();
});

export { defaultViewModel, fireEvent, screen, setup, within };
