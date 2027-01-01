import { StyleSheet } from "react-native";

import { RecurrenceHasPaidOccurrences } from "@domain/entities/errors";

import {
  defaultViewModel,
  fireEvent,
  screen,
  setup,
  within,
} from "./mocks/index.mocks";
import transactionFormTestIds from "./testIds";

it("SHOULD show the create title and the save expense footer", () => {
  setup();

  expect(
    screen.getByText("financial.transactions.form.newTitle"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("financial.transactions.form.saveExpense"),
  ).toBeOnTheScreen();
  expect(screen.queryByText("financial.transactions.delete")).toBeNull();
  expect(screen.getByTestId(transactionFormTestIds.sheet)).toBeOnTheScreen();
  expect(
    screen.getByTestId(transactionFormTestIds.saveButton),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(transactionFormTestIds.descriptionInput),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(transactionFormTestIds.amountInput),
  ).toBeOnTheScreen();
  expect(screen.queryByTestId(transactionFormTestIds.deleteButton)).toBeNull();
});

it("SHOULD show the save income label", () => {
  setup({
    saveLabelKey: "financial.transactions.form.saveIncome",
    typeTone: "income",
  });

  expect(
    screen.getByText("financial.transactions.form.saveIncome"),
  ).toBeOnTheScreen();
});

it("SHOULD show the inbox banner, the Record label AND hide Save and new (spec 165)", () => {
  setup({
    canSaveAndNew: false,
    inboxBanner: { key: "financial.inbox.source.reinvestment" },
    saveLabelKey: "financial.inbox.record",
    typeTone: "expense",
  });

  expect(
    screen.getByTestId(transactionFormTestIds.inboxBanner),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(
      'financial.inbox.fromBanner {"source":"financial.inbox.source.reinvestment"}',
    ),
  ).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.record")).toBeOnTheScreen();
  expect(
    screen.queryByTestId(transactionFormTestIds.saveAndNewButton),
  ).toBeNull();
});

it("SHOULD show a raw source text in the inbox banner", () => {
  setup({ inboxBanner: { text: "iPhone Carteira" } });

  expect(
    screen.getByText('financial.inbox.fromBanner {"source":"iPhone Carteira"}'),
  ).toBeOnTheScreen();
});

it("SHOULD show the already recorded/discarded message for an inbox conflict", () => {
  setup({ formErrorKey: "financial.inbox.notOpen" });

  expect(
    screen.getByTestId(transactionFormTestIds.formError),
  ).toHaveTextContent("financial.inbox.notOpen");
});

it("SHOULD show the edit title, save changes and the delete button", () => {
  setup({
    isEditing: true,
    saveLabelKey: "financial.common.saveChanges",
    titleKey: "financial.transactions.form.editTitle",
  });

  expect(
    screen.getByText("financial.transactions.form.editTitle"),
  ).toBeOnTheScreen();
  expect(screen.getByText("financial.common.saveChanges")).toBeOnTheScreen();
  expect(screen.getByText("financial.transactions.delete")).toBeOnTheScreen();
  expect(
    screen.getByTestId(transactionFormTestIds.deleteButton),
  ).toBeOnTheScreen();
});

it("SHOULD show the routine line of a linked row AND none otherwise (spec 187)", () => {
  setup({
    isEditing: true,
    routineLine: {
      date: "2026-12-03",
      routineId: "r-1",
      routineName: "Mel's care",
      taskName: "Yearly vaccine",
    },
  });

  expect(
    screen.getByTestId("finance.transactionDetail.routine"),
  ).toBeOnTheScreen();
});

it("SHOULD show no routine line WHEN the row is not linked (spec 187)", () => {
  setup({ isEditing: true });

  expect(screen.queryByTestId("finance.transactionDetail.routine")).toBeNull();
});

it("SHOULD NOT render a Cancel button", () => {
  setup();

  expect(screen.queryByText("common.actions.cancel")).toBeNull();
  expect(screen.queryByText("Cancel")).toBeNull();
});

it("SHOULD call onSave from the footer and onDeletePress from the delete button", () => {
  const vm = setup({ isEditing: true });

  fireEvent.press(screen.getByText("financial.transactions.form.saveExpense"));
  fireEvent.press(screen.getByText("financial.transactions.delete"));

  expect(vm.onSave).toHaveBeenCalledTimes(1);
  expect(vm.onDeletePress).toHaveBeenCalledTimes(1);
});

it("SHOULD render field errors and the form-level error", () => {
  setup({
    amountError: "financial.transactions.form.errors.amountRequired",
    categoryError: "financial.transactions.form.errors.categoryRequired",
    descriptionError: "financial.transactions.form.errors.descriptionRequired",
    formErrorKey: "financial.errors.notFound",
  });

  expect(
    screen.getByText("financial.transactions.form.errors.amountRequired"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("financial.transactions.form.errors.categoryRequired"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("financial.transactions.form.errors.descriptionRequired"),
  ).toBeOnTheScreen();
  expect(screen.getByText("financial.errors.notFound")).toBeOnTheScreen();
});

it("SHOULD show skeletons WHEN loading", () => {
  setup({ isLoading: true });

  expect(
    screen.getByText("financial.transactions.form.newTitle"),
  ).toBeOnTheScreen();
  expect(screen.getAllByTestId("transaction-form-skeleton")).toHaveLength(3);
});

it("SHOULD show the not found copy and close from it", () => {
  const vm = setup({ isNotFound: true });

  expect(screen.getByText("financial.errors.notFound")).toBeOnTheScreen();
  fireEvent.press(screen.getAllByText("common.actions.close")[0]);

  expect(vm.onClose).toHaveBeenCalled();
});

it("SHOULD show the category hint WHEN the owner has no categories and create from it", () => {
  const vm = setup({ hasNoCategories: true });

  expect(
    screen.getByText("financial.transactions.form.noCategories"),
  ).toBeOnTheScreen();
  fireEvent.press(
    screen.getByText("financial.transactions.form.createCategory"),
  );

  expect(vm.onCreateCategoryPress).toHaveBeenCalledTimes(1);
});

it("SHOULD show the account hint WHEN the owner has no accounts and create from it", () => {
  const vm = setup({ hasNoAccounts: true });

  expect(
    screen.getByText("financial.transactions.form.noAccounts"),
  ).toBeOnTheScreen();
  fireEvent.press(
    screen.getByText("financial.transactions.form.createAccount"),
  );

  expect(vm.onCreateAccountPress).toHaveBeenCalledTimes(1);
});

it("SHOULD open the category picker from the More chip", () => {
  setup();

  fireEvent.press(
    screen.getByTestId("financial.transaction-form.category-__more__"),
  );

  expect(
    screen.getByTestId("financial.transaction-form.category-picker-search"),
  ).toBeOnTheScreen();
});

it("SHOULD render the delete dialog and confirm", () => {
  const vm = setup({ isDeleteDialogOpen: true, isEditing: true });

  expect(
    screen.getByText("financial.transactions.deleteTitle"),
  ).toBeOnTheScreen();
  fireEvent.press(screen.getByText("common.actions.delete"));

  expect(vm.onDeleteConfirm).toHaveBeenCalledTimes(1);
});

it("SHOULD render the discard dialog with its actions", () => {
  const vm = setup({ isDiscardDialogOpen: true });

  expect(screen.getByText("common.form.discardTitle")).toBeOnTheScreen();
  fireEvent.press(screen.getByText("common.form.discard"));
  fireEvent.press(screen.getByText("common.form.keepEditing"));

  expect(vm.onDiscardConfirm).toHaveBeenCalledTimes(1);
  expect(vm.onDiscardCancel).toHaveBeenCalledTimes(1);
});

it("SHOULD report the amount, description and owner changes", () => {
  const vm = setup();

  fireEvent.changeText(
    screen.getByLabelText("financial.transactions.form.description"),
    "Shop",
  );
  fireEvent.press(screen.getByText("financial.common.income"));

  expect(vm.onDescriptionChange).toHaveBeenCalledWith("Shop");
  expect(vm.onTypeChange).toHaveBeenCalledWith("INCOME");
});

it("SHOULD give every owner chip an id from its owner id", () => {
  setup({ ownerChoices: [{ label: "Test Family", value: "owner-2" }] });

  expect(
    screen.getByTestId(`${transactionFormTestIds.owner}-owner-2`),
  ).toBeOnTheScreen();
});

describe("Pay with (spec 029)", () => {
  it("SHOULD hide the Pay with control WHEN the user has no card", () => {
    setup({ hasCards: false });

    expect(screen.queryByTestId(transactionFormTestIds.payWith)).toBeNull();
  });

  it("SHOULD call onPayWithChange WHEN Card is picked", () => {
    const vm = setup();

    fireEvent.press(
      screen.getByText("financial.transactions.form.payWithCard"),
    );

    expect(vm.onPayWithChange).toHaveBeenCalledWith("CARD");
  });

  it("SHOULD NOT offer the Installments switch outside Card mode", () => {
    setup();
    expect(
      screen.queryByTestId(transactionFormTestIds.installmentsSwitch),
    ).toBeNull();
  });

  it("SHOULD show the count, the split preview and the first/last invoice WHEN installments are on", () => {
    const vm = setup({
      installments: {
        count: 3,
        countText: "3",
        enabled: true,
        error: undefined,
        preview: { first: 3334, hasRemainder: true, others: 3333 },
        range: { first: "2026-10", last: "2026-12" },
        visible: true,
      },
      payWith: "CARD",
    });

    expect(
      screen.getByTestId(transactionFormTestIds.installmentsSwitch),
    ).toBeOnTheScreen();
    fireEvent.changeText(
      screen.getByTestId(transactionFormTestIds.installmentsCount),
      "4",
    );
    expect(vm.onInstallmentsCountChange).toHaveBeenCalledWith("4");
    expect(
      screen.getByTestId(transactionFormTestIds.installmentsPreview),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.installmentsInvoices),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the plain preview WHEN the split is even AND the total label", () => {
    setup({
      installments: {
        count: 10,
        countText: "10",
        enabled: true,
        error: undefined,
        preview: { first: 51200, hasRemainder: false, others: 51200 },
        range: undefined,
        visible: true,
      },
      payWith: "CARD",
    });

    expect(
      screen.getByTestId(transactionFormTestIds.installmentsPreview),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(transactionFormTestIds.installmentsInvoices),
    ).toBeNull();
    expect(
      screen.getByText("financial.transactions.form.totalValue"),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide the type control, show the card field with the hints AND disable Save WHEN the invoice is paid", () => {
    setup({
      invoiceField: {
        computedMonth: "2026-10",
        options: [
          {
            closingDate: "2026-09-30",
            disabled: true,
            dueDate: "2026-10-10",
            isComputed: false,
            month: "2026-09",
            readOnly: false,
            status: "PAID" as const,
          },
          {
            closingDate: "2026-10-31",
            disabled: false,
            dueDate: "2026-11-10",
            isComputed: true,
            month: "2026-10",
            readOnly: false,
            status: "OPEN" as const,
          },
          {
            closingDate: "2026-11-30",
            disabled: false,
            dueDate: "2026-12-10",
            isComputed: false,
            month: "2026-11",
            readOnly: false,
            status: "FUTURE" as const,
          },
        ],
        value: "2026-10",
      },
      invoiceHint: { due: "2026-11-10", month: "2026-10" },
      invoiceMonthLabelDate: new Date(2026, 9, 1),
      isInvoicePaid: true,
      isSaveDisabled: true,
      overLimitCents: 12000,
      payWith: "CARD",
    });

    expect(screen.queryByTestId(transactionFormTestIds.type)).toBeNull();
    expect(
      screen.queryByTestId(transactionFormTestIds.accountSelect),
    ).toBeNull();
    expect(
      screen.getByTestId(transactionFormTestIds.cardSelect),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.invoiceField),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.overLimit),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.invoicePaid),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.saveButton).props
        .accessibilityState?.disabled,
    ).toBe(true);
  });

  describe("invoice field (spec 095)", () => {
    const field = {
      computedMonth: "2026-10",
      options: [
        {
          closingDate: "2026-09-30",
          disabled: true,
          dueDate: "2026-10-10",
          isComputed: false,
          month: "2026-09",
          readOnly: false,
          status: "PAID" as const,
        },
        {
          closingDate: "2026-10-31",
          disabled: false,
          dueDate: "2026-11-10",
          isComputed: true,
          month: "2026-10",
          readOnly: false,
          status: "OPEN" as const,
        },
        {
          closingDate: "2026-11-30",
          disabled: false,
          dueDate: "2026-12-10",
          isComputed: false,
          month: "2026-11",
          readOnly: false,
          status: "FUTURE" as const,
        },
      ],
      value: "2026-10",
    };

    it("SHOULD show the invoice with its due date AND no hint WHEN it follows the date", () => {
      setup({ invoiceField: field, payWith: "CARD" });

      expect(
        screen.getByTestId(`${transactionFormTestIds.invoiceField}-value`).props
          .children,
      ).toContain("financial.transactions.form.invoiceFieldValue");
      expect(
        screen.queryByTestId(`${transactionFormTestIds.invoiceField}-hint`),
      ).toBeNull();
    });

    it("SHOULD show the hint that resets the choice WHEN the invoice is not the computed one", () => {
      const vm = setup({
        invoiceField: { ...field, value: "2026-11" },
        payWith: "CARD",
      });

      expect(
        screen.getByTestId(`${transactionFormTestIds.invoiceField}-hint`),
      ).toBeOnTheScreen();

      fireEvent.press(
        screen.getByTestId(`${transactionFormTestIds.invoiceField}-reset`),
      );

      expect(vm.onInvoiceReset).toHaveBeenCalledTimes(1);
    });

    it("SHOULD hand the picked month to the view model", () => {
      const vm = setup({ invoiceField: field, payWith: "CARD" });

      fireEvent.press(screen.getByTestId(transactionFormTestIds.invoiceField));
      fireEvent.press(
        screen.getByTestId(
          `${transactionFormTestIds.invoiceField}-option-2026-11`,
        ),
      );

      expect(vm.onInvoiceChange).toHaveBeenCalledWith("2026-11");
    });

    it("SHOULD label the field for the 1st installment WHEN installments are on", () => {
      setup({
        installments: {
          count: 6,
          countText: "6",
          enabled: true,
          error: undefined,
          preview: undefined,
          range: undefined,
          visible: true,
        },
        invoiceField: field,
        payWith: "CARD",
      });

      expect(
        screen.getByText("financial.transactions.form.invoiceFieldFirst"),
      ).toBeOnTheScreen();
    });

    it("SHOULD NOT show the field WHEN the view model has none (account, repeat, recurring)", () => {
      setup({ invoiceField: undefined, payWith: "CARD" });

      expect(
        screen.queryByTestId(transactionFormTestIds.invoiceField),
      ).toBeNull();
    });

    it("SHOULD keep a paid neighbour unselectable", () => {
      const vm = setup({ invoiceField: field, payWith: "CARD" });

      fireEvent.press(screen.getByTestId(transactionFormTestIds.invoiceField));
      fireEvent.press(
        screen.getByTestId(
          `${transactionFormTestIds.invoiceField}-option-2026-09`,
        ),
      );

      expect(vm.onInvoiceChange).not.toHaveBeenCalled();
    });
  });

  it("SHOULD show a hint WHEN the owner has no card", () => {
    setup({ hasNoCards: true, payWith: "CARD" });

    expect(
      screen.getByTestId(transactionFormTestIds.missingCardHint),
    ).toBeOnTheScreen();
  });
});

it("SHOULD show Refund this purchase only WHEN the view model allows it", () => {
  const vm = setup({ canRefund: true, isEditing: true });

  fireEvent.press(screen.getByTestId(transactionFormTestIds.refundButton));
  expect(vm.onRefundPress).toHaveBeenCalledTimes(1);
});

it("SHOULD hide Refund this purchase on a new transaction", () => {
  setup();

  expect(screen.queryByTestId(transactionFormTestIds.refundButton)).toBeNull();
});

describe("paid switch (spec 033)", () => {
  it("SHOULD render the switch WHEN paying with an account AND hide it for a card", () => {
    setup();
    expect(screen.getByTestId(transactionFormTestIds.paid)).toBeOnTheScreen();
  });

  it("SHOULD hide the switch WHEN the view model says so", () => {
    setup({ showPaid: false });
    expect(screen.queryByTestId(transactionFormTestIds.paid)).toBeNull();
  });
});

describe("repeat and recurring occurrences (spec 034)", () => {
  const recurring = {
    ...{
      deleteScope: "ONLY_THIS" as const,
      endError: undefined,
      endHelperKey: undefined,
      frequencyHelperKey: undefined,
      initialFrequency: undefined,
      isAllDeleteOpen: false,
      isEndLocked: false,
      isFrequencyLocked: false,
      isRecurring: false,
      isRepeatToggleVisible: true,
      preview: undefined,
      scope: "ONLY_THIS" as const,
    },
  };

  it("SHOULD show the Repeat switch AND call the toggle", () => {
    const vm = setup();

    fireEvent(
      screen.getByTestId(transactionFormTestIds.repeat),
      "valueChange",
      true,
    );

    expect(vm.onRepeatToggle).toHaveBeenCalledWith(true);
    expect(screen.queryByTestId(transactionFormTestIds.repeatEnd)).toBeNull();
  });

  it("SHOULD show the interval block AND the end date WHEN Repeat is on", () => {
    const vm = setup({ recurrence: { ...recurring }, repeatOn: true });

    expect(
      screen.getByTestId(transactionFormTestIds.repeatEnd),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.recurrenceInterval),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.recurrencePreview),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("financial.transactions.form.paidFirstOnly"),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId(`${transactionFormTestIds.recurrenceUnit}.WEEK`),
    );
    expect(vm.onRepeatFrequencyChange).toHaveBeenCalledWith({
      interval: 1,
      unit: "WEEK",
    });
  });

  it("SHOULD summarize the change WHEN a series is edited to another interval", () => {
    setup({
      isEditing: true,
      recurrence: {
        ...recurring,
        initialFrequency: { interval: 2, unit: "MONTH" },
        isRecurring: true,
      },
      repeatFrequency: { interval: 3, unit: "MONTH" },
      repeatOn: true,
    });

    expect(
      screen.getByTestId(transactionFormTestIds.recurrenceChange),
    ).toHaveTextContent(/label.*→.*label/);
  });

  it("SHOULD show the range error AND hide the preview WHEN the interval is out of range", () => {
    setup({
      recurrence: { ...recurring },
      repeatFrequency: { interval: 25, unit: "MONTH" },
      repeatOn: true,
    });

    expect(
      screen.getByTestId(transactionFormTestIds.recurrenceIntervalError),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(transactionFormTestIds.recurrencePreview),
    ).toBeNull();
  });

  it("SHOULD show the scope selector AND lock account, date, frequency and end WHEN editing a recurring row", () => {
    const vm = setup({
      isEditing: true,
      recurrence: {
        ...recurring,
        endHelperKey: "financial.recurrence.lockedAll" as never,
        frequencyHelperKey: "financial.recurrence.lockedThisAndNext" as never,
        isEndLocked: true,
        isFrequencyLocked: true,
        isRecurring: true,
        isRepeatToggleVisible: false,
      },
      repeatOn: true,
      scopeLocks: {
        account: true,
        accountHelperKey: "financial.recurrence.lockedThisAndNext" as never,
        date: false,
        dateHelperKey: undefined,
        paid: false,
      },
    });

    fireEvent.press(
      screen.getByTestId("financial.recurrence-edit.scope-THIS_AND_NEXT"),
    );

    expect(vm.onScopeChange).toHaveBeenCalledWith("THIS_AND_NEXT");
    expect(screen.queryByTestId(transactionFormTestIds.repeat)).toBeNull();
    expect(
      screen.getAllByText("financial.recurrence.lockedThisAndNext").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("financial.recurrence.lockedAll"),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide the paid switch WHEN the scope locks it", () => {
    setup({
      isEditing: true,
      recurrence: {
        ...recurring,
        isRecurring: true,
        isRepeatToggleVisible: false,
      },
      repeatOn: true,
      scopeLocks: {
        account: true,
        accountHelperKey: undefined,
        date: true,
        dateHelperKey: "financial.recurrence.lockedOnlyThis" as never,
        paid: true,
      },
    });

    expect(screen.queryByTestId(transactionFormTestIds.paid)).toBeNull();
    expect(
      screen.getByText("financial.recurrence.lockedOnlyThis"),
    ).toBeOnTheScreen();
  });

  it("SHOULD open the delete sheet WITH the three scopes AND delete by scope", () => {
    const vm = setup({
      isDeleteDialogOpen: true,
      isEditing: true,
      recurrence: {
        ...recurring,
        isRecurring: true,
        isRepeatToggleVisible: false,
      },
      repeatOn: true,
    });

    fireEvent.press(
      screen.getByTestId(`${transactionFormTestIds.recurrenceDeleteScope}-ALL`),
    );
    fireEvent.press(
      screen.getByTestId(transactionFormTestIds.recurrenceDeleteSheet),
    );

    expect(vm.onRecurrenceDeleteScopeChange).toHaveBeenCalledWith("ALL");
    expect(vm.onRecurrenceDeletePress).toHaveBeenCalled();
    expect(
      screen.queryByTestId(transactionFormTestIds.deleteDialog),
    ).toBeNull();
  });

  it("SHOULD ask to delete all, then ask again WITH the counts for paid occurrences", () => {
    const vm = setup({
      isEditing: true,
      paidConflict: new RecurrenceHasPaidOccurrences({
        detachedCount: 1,
        paidCount: 3,
        paidTotal: 600000,
      }),
      recurrence: {
        ...recurring,
        isAllDeleteOpen: true,
        isRecurring: true,
        isRepeatToggleVisible: false,
      },
      repeatOn: true,
    });

    expect(
      screen.getByText("financial.recurrence.deleteAnyway"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/financial.recurrence.deletePaidWarning/),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId(
        `${transactionFormTestIds.recurrenceDeletePaidDialog}-confirm`,
      ),
    );
    fireEvent.press(
      screen.getByTestId(
        `${transactionFormTestIds.recurrenceDeleteAllDialog}-confirm`,
      ),
    );

    expect(vm.onRecurrenceDeletePaidConfirm).toHaveBeenCalled();
    expect(vm.onRecurrenceDeleteConfirm).toHaveBeenCalled();
  });

  it("SHOULD NOT mention detached purchases WHEN there are none", () => {
    setup({
      isEditing: true,
      paidConflict: new RecurrenceHasPaidOccurrences({
        detachedCount: 0,
        paidCount: 1,
        paidTotal: 100,
      }),
      recurrence: {
        ...recurring,
        isRecurring: true,
        isRepeatToggleVisible: false,
      },
      repeatOn: true,
    });

    expect(screen.queryByText(/detachedWarning/)).toBeNull();
  });
});

describe("wide layout (spec 037)", () => {
  const sheet = transactionFormTestIds.sheet;

  function column(side: "left" | "right") {
    return within(screen.getByTestId(`${sheet}-column-${side}`));
  }

  it("SHOULD be a form dialog with the type, amount and description on the left", () => {
    setup({}, "expanded");

    expect(
      StyleSheet.flatten(screen.getByTestId(sheet).props.style).maxWidth,
    ).toBe(880);
    expect(
      column("left").getByTestId(transactionFormTestIds.type),
    ).toBeOnTheScreen();
    expect(
      column("left").getByTestId(transactionFormTestIds.amountInput),
    ).toBeOnTheScreen();
    expect(
      column("left").getByTestId(transactionFormTestIds.descriptionInput),
    ).toBeOnTheScreen();
    expect(
      column("right").getByTestId(transactionFormTestIds.dateField),
    ).toBeOnTheScreen();
  });

  it.each([false, true])(
    "SHOULD render the paid row once, in the right column (editing: %s)",
    (isEditing) => {
      setup(
        {
          isEditing,
          paidLabelKey: "financial.transactions.form.paid",
          showPaid: true,
        },
        "expanded",
      );

      expect(screen.getAllByTestId(transactionFormTestIds.paid)).toHaveLength(
        1,
      );
      expect(
        column("right").getByTestId(transactionFormTestIds.paid),
      ).toBeOnTheScreen();
    },
  );

  it("SHOULD show the form error full width, after the columns", () => {
    setup({ formErrorKey: "financial.errors.notFound" }, "expanded");

    expect(
      within(screen.getByTestId(`${sheet}-column-left`)).queryByTestId(
        transactionFormTestIds.formError,
      ),
    ).toBeNull();
    expect(
      screen.getByTestId(transactionFormTestIds.formError),
    ).toBeOnTheScreen();
  });

  it("SHOULD put Delete in the footer when editing on wide and in the body on compact", () => {
    setup({ isEditing: true }, "expanded");
    expect(
      within(screen.getByTestId(`${sheet}-footer`)).getByTestId(
        transactionFormTestIds.deleteButton,
      ),
    ).toBeOnTheScreen();
    screen.unmount();

    const vm = setup({ isEditing: true });
    fireEvent.press(
      within(screen.getByTestId(`${sheet}-body`)).getByTestId(
        transactionFormTestIds.deleteButton,
      ),
    );
    expect(vm.onDeletePress).toHaveBeenCalledTimes(1);
  });
});

describe("save and add another (spec 039)", () => {
  it("SHOULD show Save and Save and add another in create mode", () => {
    setup();

    expect(
      screen.getByTestId(transactionFormTestIds.saveButton),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionFormTestIds.saveAndNewButton),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("financial.transactions.form.saveAndNew"),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide Save and add another WHEN it is not offered (editing)", () => {
    setup({ canSaveAndNew: false, isEditing: true });

    expect(
      screen.queryByTestId(transactionFormTestIds.saveAndNewButton),
    ).toBeNull();
  });

  it("SHOULD call onSaveAndNew, not onSave, WHEN it is pressed", () => {
    const vm = setup();

    fireEvent.press(
      screen.getByTestId(transactionFormTestIds.saveAndNewButton),
    );

    expect(vm.onSaveAndNew).toHaveBeenCalledTimes(1);
    expect(vm.onSave).not.toHaveBeenCalled();
  });

  it("SHOULD disable both buttons while saving", () => {
    setup({ isBlocking: true, isSaving: true, isSavingNext: true });

    expect(
      screen.getByTestId(transactionFormTestIds.saveButton).props
        .accessibilityState?.disabled,
    ).toBe(true);
    expect(
      screen.getByTestId(transactionFormTestIds.saveAndNewButton).props
        .accessibilityState?.disabled,
    ).toBe(true);
  });

  it("SHOULD show Saving on the primary button AND block delete WHILE a blocking request runs (spec 061)", () => {
    setup({ isBlocking: true, isEditing: true, isSaving: true });

    expect(screen.getByText("financial.transactionModal.saving")).toBeTruthy();
    expect(
      screen.getByTestId(transactionFormTestIds.deleteButton).props
        .accessibilityState?.disabled,
    ).toBe(true);
  });

  it("SHOULD show the notice WHEN isSaved", () => {
    setup({ isSaved: true });

    expect(
      screen.getByTestId(transactionFormTestIds.savedToast),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("financial.transactions.form.saved"),
    ).toBeOnTheScreen();
  });

  it("SHOULD NOT show the notice by default", () => {
    setup();

    expect(screen.queryByTestId(transactionFormTestIds.savedToast)).toBeNull();
  });
});

describe("tags field (spec 043)", () => {
  function input() {
    return screen.getByTestId(`${transactionFormTestIds.tags}-input`);
  }

  it("SHOULD show the chosen tags as chips AND remove one", () => {
    const vm = setup({ tags: ["fixo", "viagem"] });

    expect(
      screen.getByTestId(`${transactionFormTestIds.tags}-chip-fixo`),
    ).toBeOnTheScreen();
    fireEvent.press(
      screen.getByTestId(`${transactionFormTestIds.tags}-chip-remove-fixo`),
    );

    expect(vm.onTagsChange).toHaveBeenCalledWith(["viagem"]);
  });

  it("SHOULD suggest the tags of the owner WHEN focused AND add one", () => {
    const vm = setup({
      tagSuggestions: [{ id: "1", label: "gasto-fixo", meta: "24" }],
    });

    fireEvent(input(), "focus");
    fireEvent.press(
      screen.getByTestId(
        `${transactionFormTestIds.tags}-suggestion-gasto-fixo`,
      ),
    );

    expect(vm.onTagsChange).toHaveBeenCalledWith(["gasto-fixo"]);
  });

  it("SHOULD offer to create a new tag from what is typed", () => {
    const vm = setup();

    fireEvent(input(), "focus");
    fireEvent.changeText(input(), "presente");
    fireEvent.press(
      screen.getByTestId(`${transactionFormTestIds.tags}-create`),
    );

    expect(vm.onTagsChange).toHaveBeenCalledWith(["presente"]);
  });

  it("SHOULD stop at 10 tags AND explain it", () => {
    setup({ tags: Array.from({ length: 10 }, (_, index) => `t${index}`) });

    expect(input().props.editable).toBe(false);
    expect(
      screen.getByText("financial.transactions.form.tagsMax"),
    ).toBeOnTheScreen();
  });
});

describe("notes (spec 059)", () => {
  it.each(["compact", "expanded"] as const)(
    "SHOULD show the notes field once WHEN the layout is %s, and report the typing",
    (breakpoint) => {
      const vm = setup({ notes: "Casa" }, breakpoint);

      expect(
        screen.getAllByTestId(transactionFormTestIds.notesInput),
      ).toHaveLength(1);
      fireEvent.changeText(
        screen.getByTestId(transactionFormTestIds.notesInput),
        "Casa → Aeroporto",
      );
      expect(vm.onNotesChange).toHaveBeenCalledWith("Casa → Aeroporto");
    },
  );

  it("SHOULD hide the notes field WHEN the row is a system row", () => {
    setup({ showNotes: false });

    expect(screen.queryByTestId(transactionFormTestIds.notesInput)).toBeNull();
  });
});

describe("description suggestions (specs 060 and 129)", () => {
  const suggestion = {
    categoryColor: "#3B82F6",
    categoryIcon: "car",
    entry: {} as never,
    id: "uber-key",
    label: "Uber",
    matchRange: [0, 2] as [number, number],
    subtitle: "Cartão Nubank · R$ 9,90",
    type: "EXPENSE" as const,
  };

  it("SHOULD list the suggestions under the description AND report the pick", () => {
    const vm = setup({
      description: "ub",
      descriptionSuggestions: [suggestion],
    });

    fireEvent(
      screen.getByTestId(transactionFormTestIds.descriptionInput),
      "focus",
    );
    fireEvent.press(
      screen.getByTestId(
        `${transactionFormTestIds.description}-suggestion-Uber`,
      ),
    );

    expect(vm.onDescriptionSelect).toHaveBeenCalledWith("uber-key");
  });

  it("SHOULD show the second line of the row", () => {
    setup({ description: "ub", descriptionSuggestions: [suggestion] });

    fireEvent(
      screen.getByTestId(transactionFormTestIds.descriptionInput),
      "focus",
    );

    expect(screen.getByText("Cartão Nubank · R$ 9,90")).toBeOnTheScreen();
  });

  it("SHOULD mark a typo match with the similar badge", () => {
    setup({
      description: "ubr",
      descriptionSuggestions: [
        { ...suggestion, badge: "similar" as const, matchRange: undefined },
      ],
    });

    fireEvent(
      screen.getByTestId(transactionFormTestIds.descriptionInput),
      "focus",
    );

    expect(
      screen.getByText("financial.transactions.form.suggestionSimilar"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the fixed-amount hint under Amount only WHEN the amount was filled", () => {
    setup({ amountFixedHint: true });

    expect(
      screen.getByTestId(transactionFormTestIds.amountFixedHint),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("financial.transactions.form.amountFixedHint"),
    ).toBeOnTheScreen();
  });

  it("SHOULD NOT show the hint WHEN the amount was not filled", () => {
    setup({ amountFixedHint: false });

    expect(
      screen.queryByTestId(transactionFormTestIds.amountFixedHint),
    ).toBeNull();
  });

  it("SHOULD show no list WHEN there are no suggestions", () => {
    setup({ description: "ub", descriptionSuggestions: [] });

    fireEvent(
      screen.getByTestId(transactionFormTestIds.descriptionInput),
      "focus",
    );
    expect(
      screen.queryByTestId(`${transactionFormTestIds.description}-menu`),
    ).toBeNull();
  });
});

describe("projected switch (spec 096)", () => {
  it("SHOULD show the Projected switch WHEN the form allows it AND report the toggle", () => {
    const vm = setup({ projected: { on: false, visible: true } });

    fireEvent(
      screen.getByTestId(transactionFormTestIds.projectedSwitch),
      "valueChange",
      true,
    );

    expect(vm.onProjectedToggle).toHaveBeenCalledWith(true);
    expect(
      screen.queryByTestId(transactionFormTestIds.projectedNote),
    ).toBeNull();
  });

  it("SHOULD say Installments are unavailable WHEN Projected is on", () => {
    setup({ projected: { on: true, visible: true } });

    expect(
      screen.getByTestId(transactionFormTestIds.projectedNote),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide the switch WHEN the form does not allow it", () => {
    setup();

    expect(
      screen.queryByTestId(transactionFormTestIds.projectedSwitch),
    ).toBeNull();
  });
});

describe("series a routine task drives (spec 188)", () => {
  function managed(isOpenOccurrence: boolean) {
    return {
      isOpenOccurrence,
      onEditInRoutine: jest.fn(),
      onSkipInRoutine: jest.fn(),
      routineName: "House care",
    };
  }

  it("SHOULD show the managed card with Edit in the routine", () => {
    const vm = managed(false);
    setup({
      isEditing: true,
      managed: vm,
      recurrence: { ...defaultViewModel.recurrence, isRecurring: true },
    });

    expect(
      screen.getByTestId(transactionFormTestIds.managedByRoutine),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'financial.transactions.managedByRoutine {"routine":"House care"}',
      ),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(transactionFormTestIds.editInRoutine));

    expect(vm.onEditInRoutine).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByTestId(transactionFormTestIds.skipInRoutine),
    ).toBeNull();
    expect(
      screen.getByTestId(transactionFormTestIds.deleteButton),
    ).toBeOnTheScreen();
  });

  it("SHOULD hide Delete AND offer Skip in the routine on the open occurrence", () => {
    const vm = managed(true);
    setup({ isEditing: true, managed: vm });

    expect(
      screen.queryByTestId(transactionFormTestIds.deleteButton),
    ).toBeNull();

    fireEvent.press(screen.getByTestId(transactionFormTestIds.skipInRoutine));

    expect(vm.onSkipInRoutine).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show no managed card for an ordinary series", () => {
    setup({ isEditing: true });

    expect(
      screen.queryByTestId(transactionFormTestIds.managedByRoutine),
    ).toBeNull();
  });
});
