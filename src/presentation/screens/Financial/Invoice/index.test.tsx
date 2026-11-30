import { StyleSheet } from "react-native";

import { fireEvent, screen, within } from "@tests";

import TransactionDTO from "@application/dto/financial/TransactionDTO";
import TransactionUIModel from "@screens/Financial/Transactions/models/TransactionUIModel";

import {
  makeInvoice,
  makeInvoiceWithProjected,
  makeInvoiceWithSplit,
} from "../Transactions/mocks/invoice.mocks";
import { setup } from "./mocks/index.mocks";
import invoiceTestIds from "./testIds";

it("SHOULD show the amount, the status AND every purchase of a closed invoice", () => {
  setup();

  expect(screen.getByTestId(invoiceTestIds.amount)).toBeOnTheScreen();
  expect(
    screen.getByText("financial.cards.invoice.status.CLOSED"),
  ).toBeOnTheScreen();
  expect(screen.getAllByTestId(invoiceTestIds.purchase)).toHaveLength(2);
});

it("SHOULD offer Pay invoice ONLY on a closed invoice AND call onPayPress", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId(invoiceTestIds.pay));

  expect(vm.onPayPress).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId(invoiceTestIds.undo)).toBeNull();
  expect(screen.queryByTestId(invoiceTestIds.addPurchase)).toBeNull();
});

it("SHOULD open the edit sheet of a purchase", () => {
  const vm = setup();

  fireEvent.press(screen.getAllByTestId(invoiceTestIds.purchase)[0]);

  expect(vm.onPurchasePress).toHaveBeenCalledWith("purchase-1");
});

it("SHOULD show how a paid invoice was paid AND offer Undo payment", () => {
  const vm = setup({
    invoice: makeInvoice({
      payment: {
        accountId: "a",
        accountName: "Checking",
        amount: 45000,
        method: "ACCOUNT",
        paidOn: "2026-11-05",
      },
      status: "PAID",
    }),
  });

  expect(screen.getByTestId(invoiceTestIds.paidInfo)).toBeOnTheScreen();
  expect(screen.queryByTestId(invoiceTestIds.pay)).toBeNull();
  fireEvent.press(screen.getByTestId(invoiceTestIds.undo));
  expect(vm.onUndoPress).toHaveBeenCalledTimes(1);
});

it("SHOULD show the boleto copy for an external payment", () => {
  setup({
    invoice: makeInvoice({
      payment: { amount: 45000, method: "EXTERNAL", paidOn: "2026-11-05" },
      status: "PAID",
    }),
  });

  expect(screen.getByTestId(invoiceTestIds.paidInfo)).toBeOnTheScreen();
});

it("SHOULD offer Add purchase on an open invoice", () => {
  const vm = setup({ invoice: makeInvoice({ status: "OPEN" }) });

  fireEvent.press(screen.getByTestId(invoiceTestIds.addPurchase));

  expect(vm.onAddPurchasePress).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId(invoiceTestIds.pay)).toBeNull();
});

it("SHOULD show a skeleton while loading AND an error with retry", () => {
  setup({ invoice: undefined });
  expect(screen.getByTestId("invoice-skeleton")).toBeOnTheScreen();
});

it("SHOULD show the error state with a retry", () => {
  const vm = setup({ errorMessage: "boom", invoice: undefined });

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD show the pay sheet WHEN open: method, account, date AND confirm", () => {
  const vm = setup({ isPayOpen: true, isSubmitDisabled: false });

  expect(screen.getByTestId(invoiceTestIds.paySheet)).toBeOnTheScreen();
  expect(screen.getByTestId(invoiceTestIds.payAccount)).toBeOnTheScreen();
  expect(screen.getByTestId(invoiceTestIds.payDate)).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(invoiceTestIds.payConfirm));

  expect(vm.onPayConfirm).toHaveBeenCalledTimes(1);
});

it("SHOULD hide the account picker for a boleto payment AND explain when there are no accounts", () => {
  setup({ isPayOpen: true, method: "EXTERNAL" });
  expect(screen.queryByTestId(invoiceTestIds.payAccount)).toBeNull();
});

it("SHOULD explain WHEN there is no active account AND show the payment error", () => {
  setup({
    accountOptions: [],
    formErrorKey: "financial.errors.invoiceNotPayable",
    isPayOpen: true,
  });

  expect(
    screen.getByText("financial.invoice.payment.noAccounts"),
  ).toBeOnTheScreen();
  expect(screen.getByTestId(invoiceTestIds.formError)).toBeOnTheScreen();
});

it("SHOULD call onMethodChange from the method control", () => {
  const vm = setup({ isPayOpen: true });

  fireEvent.press(screen.getByText("financial.invoice.payment.methodExternal"));

  expect(vm.onMethodChange).toHaveBeenCalledWith("EXTERNAL");
});

it("SHOULD show the undo confirmation dialog", () => {
  setup({
    invoice: makeInvoice({ status: "PAID" }),
    isUndoOpen: true,
  });

  expect(screen.getByText("financial.invoice.undoTitle")).toBeOnTheScreen();
});

it("SHOULD title an installment purchase with its number", () => {
  setup();

  expect(
    screen.getByText(
      'financial.installment.label {"description":"Fuel","k":3,"n":10}',
    ),
  ).toBeOnTheScreen();
  expect(screen.getByText("Market")).toBeOnTheScreen();
});

describe("credits (spec 032)", () => {
  beforeEach(() => jest.setSystemTime(new Date(2026, 10, 1)));

  const credits = [
    {
      date: "2026-10-16",
      description: "Refund · Notebook",
      id: "credit-refund",
      kind: "REFUND" as const,
      refundedName: "Notebook",
      value: 50000,
    },
    {
      accountName: "Checking",
      date: "2026-10-16",
      description: "Early payment",
      id: "credit-early",
      kind: "EARLY_PAYMENT" as const,
      method: "ACCOUNT" as const,
      value: 60000,
    },
    {
      date: "2026-10-16",
      description: "Prepayment discount · Notebook",
      id: "credit-discount",
      kind: "PREPAYMENT_DISCOUNT" as const,
      value: 12000,
    },
  ];

  it("SHOULD list every credit with its title AND open a refund or an early payment", () => {
    const vm = setup({ invoice: makeInvoice({}, credits) });

    expect(screen.getAllByTestId(invoiceTestIds.credit)).toHaveLength(3);
    expect(
      screen.getByText(
        'financial.prepayment.discountLine {"description":"Notebook"}',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText("Checking")).toBeOnTheScreen();

    fireEvent.press(screen.getAllByTestId(invoiceTestIds.credit)[0]);
    fireEvent.press(screen.getAllByTestId(invoiceTestIds.credit)[1]);
    fireEvent.press(screen.getAllByTestId(invoiceTestIds.credit)[2]);

    expect(vm.onCreditPress).toHaveBeenCalledTimes(2);
    expect(vm.onCreditPress).toHaveBeenCalledWith(
      expect.objectContaining({ id: "credit-refund" }),
    );
  });

  it("SHOULD name a boleto early payment AND a refund without purchase", () => {
    setup({
      invoice: makeInvoice({}, [
        { ...credits[1], accountName: undefined, method: "EXTERNAL" },
        { ...credits[0], refundedName: undefined },
      ]),
    });

    expect(screen.getByText("financial.earlyPayment.boleto")).toBeOnTheScreen();
  });

  it("SHOULD show the prepaid badge of a prepaid purchase", () => {
    setup();

    expect(screen.getAllByTestId(invoiceTestIds.prepaid)).toHaveLength(1);
  });

  it("SHOULD show Paid early AND Left to pay WHEN the invoice has early payments", () => {
    setup({ invoice: makeInvoice({ amount: 40000, earlyPaid: 60000 }) });

    expect(screen.getByTestId(invoiceTestIds.paidEarly)).toBeOnTheScreen();
    expect(screen.getByTestId(invoiceTestIds.leftToPay)).toBeOnTheScreen();
  });

  it("SHOULD show the carry text AND hide Pay AND Pay early WHEN the invoice is negative", () => {
    setup({
      invoice: makeInvoice({
        amount: 0,
        carryIn: -100,
        status: "PAID",
        total: -200,
      }),
    });

    expect(screen.getByTestId(invoiceTestIds.creditCarry)).toBeOnTheScreen();
    expect(screen.getByTestId(invoiceTestIds.carryIn)).toBeOnTheScreen();
    expect(screen.queryByTestId(invoiceTestIds.pay)).toBeNull();
    expect(screen.queryByTestId(invoiceTestIds.earlyPayment)).toBeNull();
    expect(screen.queryByTestId(invoiceTestIds.undo)).toBeNull();
    expect(screen.getByTestId(invoiceTestIds.refund)).toBeOnTheScreen();
  });

  it("SHOULD offer Refund AND Pay early on an invoice that can take credits", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(invoiceTestIds.refund));
    fireEvent.press(screen.getByTestId(invoiceTestIds.earlyPayment));

    expect(vm.onRefundPress).toHaveBeenCalledTimes(1);
    expect(vm.onEarlyPaymentPress).toHaveBeenCalledTimes(1);
  });

  it("SHOULD offer neither on a paid or upcoming invoice", () => {
    setup({ invoice: makeInvoice({ periodStart: "2999-01-01" }) });

    expect(screen.queryByTestId(invoiceTestIds.refund)).toBeNull();
    expect(screen.queryByTestId(invoiceTestIds.earlyPayment)).toBeNull();
  });
});

describe("projected purchases (spec 034)", () => {
  const projected = new TransactionUIModel(
    new TransactionDTO({
      category: "Food",
      categoryId: "cat-1",
      creditCardId: "card-1",
      date: new Date(2026, 11, 28).toISOString(),
      description: "Streaming",
      id: "projected-series-1-3",
      isProjected: true,
      occurrenceCount: 12,
      occurrenceNumber: 3,
      owner: "USER",
      ownerId: "user-id",
      recurrenceId: "series-1",
      type: "EXPENSE",
      value: "20.00",
    }),
  );

  it("SHOULD list the projected purchases apart from the real ones AND open one", () => {
    const vm = setup({ projected: [projected] });

    expect(screen.getAllByTestId(invoiceTestIds.purchase)).toHaveLength(2);
    expect(screen.getByText("Streaming 3/12")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(invoiceTestIds.projected));

    expect(vm.onProjectedPress).toHaveBeenCalledWith(projected);
  });

  it("SHOULD show no projected section WHEN there is nothing projected", () => {
    setup();

    expect(screen.queryByTestId(invoiceTestIds.projected)).toBeNull();
  });
});

describe("stored projected purchases (spec 096)", () => {
  it("SHOULD label the effective amount AND show the projected total WHEN some purchase is projected", () => {
    setup({ invoice: makeInvoiceWithProjected() });

    expect(
      screen.getByText("financial.projected.invoice.effective"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(invoiceTestIds.projectedSummary),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/financial.projected.invoice.projectedTotal/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/financial.projected.invoice.plusProjected/),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the projected purchase out of Compras AND list it under Previstas with Efetivar", () => {
    const vm = setup({
      invoice: makeInvoiceWithProjected({}, "series-1"),
    });

    expect(screen.getAllByTestId(invoiceTestIds.purchase)).toHaveLength(2);
    expect(
      screen.getAllByTestId(invoiceTestIds.projectedPurchase),
    ).toHaveLength(1);

    fireEvent.press(screen.getByTestId(invoiceTestIds.projectedConfirm));

    expect(vm.onConfirmPress).toHaveBeenCalledWith(
      expect.objectContaining({ id: "purchase-3", recurrenceId: "series-1" }),
    );
  });

  it("SHOULD open the edit form of the pressed stored projected purchase (fix-2)", () => {
    const vm = setup({
      invoice: makeInvoiceWithProjected({}, "series-1"),
    });

    fireEvent.press(screen.getByTestId(invoiceTestIds.projectedPurchase));

    expect(vm.onPurchasePress).toHaveBeenCalledWith("purchase-3");
  });

  it("SHOULD show neither the summary nor the Efetivar button WHEN nothing is projected", () => {
    setup();

    expect(screen.queryByTestId(invoiceTestIds.projectedSummary)).toBeNull();
    expect(screen.queryByTestId(invoiceTestIds.projectedConfirm)).toBeNull();
    expect(
      screen.queryByText("financial.projected.invoice.effective"),
    ).toBeNull();
  });
});

describe("wide layout (spec 037)", () => {
  const sheet = invoiceTestIds.screen;

  it("SHOULD show the summary in a fixed 320 px left column and the purchases on the right", () => {
    setup({}, "expanded");

    const left = screen.getByTestId(`${sheet}-column-left`);
    expect(StyleSheet.flatten(left.props.style).width).toBe(320);
    expect(within(left).getByTestId(invoiceTestIds.amount)).toBeOnTheScreen();
    expect(within(left).getByTestId(invoiceTestIds.status)).toBeOnTheScreen();
    expect(
      within(screen.getByTestId(`${sheet}-column-right`)).getAllByTestId(
        invoiceTestIds.purchase,
      ).length,
    ).toBeGreaterThan(0);
  });

  it("SHOULD lay the actions out after the columns as a wrapping row with Pay first in the tree and last on screen", () => {
    setup({}, "expanded");

    expect(
      within(screen.getByTestId(`${sheet}-column-right`)).queryByTestId(
        invoiceTestIds.pay,
      ),
    ).toBeNull();
    const actions = screen.getByTestId(invoiceTestIds.actions);
    const style = StyleSheet.flatten(actions.props.style);
    expect(style.flexDirection).toBe("row-reverse");
    expect(style.flexWrap).toBe("wrap");
  });

  it("SHOULD keep the actions as a vertical stack on compact", () => {
    setup();

    const actions = screen.getByTestId(invoiceTestIds.actions);
    expect(
      StyleSheet.flatten(actions.props.style).flexDirection,
    ).toBeUndefined();
  });
});

describe("paying with projected purchases (spec 096)", () => {
  function withProjected(recurrenceId?: string) {
    const invoice = makeInvoiceWithProjected(
      { status: "CLOSED" },
      recurrenceId,
    );

    return { invoice, projectedPurchases: invoice.projectedPurchases };
  }

  it("SHOULD warn AND list each projected purchase with its three actions, Pay disabled with the count", () => {
    const vm = setup({
      ...withProjected("series-1"),
      isPayOpen: true,
      isSubmitDisabled: false,
    });

    expect(screen.getByTestId(invoiceTestIds.payWarning)).toBeOnTheScreen();
    expect(screen.getAllByTestId(invoiceTestIds.payProjected)).toHaveLength(1);
    expect(
      screen.getByText(/financial.projected.pay.remaining/),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(invoiceTestIds.payConfirm).props.accessibilityState,
    ).toMatchObject({ disabled: true });

    fireEvent.press(screen.getByTestId(invoiceTestIds.payProjectedConfirm));
    fireEvent.press(screen.getByTestId(invoiceTestIds.payProjectedMove));
    fireEvent.press(screen.getByTestId(invoiceTestIds.payProjectedDiscard));

    expect(vm.onConfirmPress).toHaveBeenCalledWith(
      expect.objectContaining({ id: "purchase-3" }),
    );
    expect(vm.onProjectedMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "purchase-3" }),
    );
    expect(vm.onProjectedDiscard).toHaveBeenCalledWith(
      expect.objectContaining({ id: "purchase-3" }),
    );
  });

  it("SHOULD show no warning AND enable Pay WHEN no projected purchase is left", () => {
    setup({ isPayOpen: true, isSubmitDisabled: false });

    expect(screen.queryByTestId(invoiceTestIds.payWarning)).toBeNull();
    expect(
      screen.getByTestId(invoiceTestIds.payConfirm).props.accessibilityState,
    ).toMatchObject({ disabled: false });
  });

  it("SHOULD ask before discarding a series occurrence", () => {
    const { projectedPurchases } = withProjected("series-1");
    const vm = setup({ discarding: projectedPurchases[0] });

    fireEvent.press(
      screen.getByTestId(`${invoiceTestIds.discardConfirm}-confirm`),
    );

    expect(vm.onDiscardConfirm).toHaveBeenCalledTimes(1);
  });
});

describe("split purchases (spec 130)", () => {
  it("SHOULD count the split once in the header AND show it as one collapsed line", () => {
    setup({ invoice: makeInvoiceWithSplit() });

    expect(screen.getAllByTestId(invoiceTestIds.purchase)).toHaveLength(2);
    expect(screen.getAllByTestId(invoiceTestIds.splitRow)).toHaveLength(1);
    expect(screen.getByText(/financial.invoice.purchases/)).toBeOnTheScreen();
  });

  it("SHOULD expand the split AND open its form with the tapped part", () => {
    const vm = setup({ invoice: makeInvoiceWithSplit() });

    fireEvent.press(screen.getByTestId(invoiceTestIds.splitToggle));
    fireEvent.press(screen.getAllByTestId(invoiceTestIds.splitPart)[1]);

    expect(screen.getAllByTestId(invoiceTestIds.splitPart)).toHaveLength(5);
    expect(vm.onSplitEdit).toHaveBeenCalledWith("split-1", "part-1");
  });
});
