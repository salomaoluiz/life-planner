import { fireEvent, render, screen } from "@tests";

import { AmountText } from "@components";
import { useTranslation } from "@presentation/i18n";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import { categories, makeTransactionDTO } from "../../mocks/index.mocks";
import TransactionUIModel from "../../models/TransactionUIModel";
import TransactionRow from "./index";
import { setup } from "./mocks/index.mocks";

it("SHOULD render description, subtitle and the signed amount", () => {
  const { item } = setup();

  expect(screen.getByText("Groceries")).toBeOnTheScreen();
  expect(screen.getByText(item.subtitle)).toBeOnTheScreen();
  const amount = screen.UNSAFE_getByType(AmountText);
  expect(amount.props.value).toBe(1250);
  expect(amount.props.type).toBe("EXPENSE");
});

it("SHOULD call onPress with the id WHEN pressed", () => {
  const { onPress } = setup();

  fireEvent.press(screen.getByTestId(transactionsTestIds.row));

  expect(onPress).toHaveBeenCalledWith("tx-1");
});

describe("investment income row (spec 107)", () => {
  const locked = new TransactionUIModel(
    makeTransactionDTO({
      externalLock: "INVESTMENT",
      id: "inc-tx",
      paid: false,
      type: "INCOME",
      value: "71.40",
    }),
  );

  it("SHOULD show the income tag, open the income on press AND confirm it from the check", () => {
    const onIncomePress = jest.fn();
    const onIncomeReceive = jest.fn();
    const onPay = jest.fn();

    render(
      <TransactionRow
        item={locked}
        onIncomePress={onIncomePress}
        onIncomeReceive={onIncomeReceive}
        onPay={onPay}
        onPress={jest.fn()}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.row));
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowPay));

    expect(
      screen.getByTestId(transactionsTestIds.rowIncomeTag),
    ).toBeOnTheScreen();
    expect(onIncomePress).toHaveBeenCalledWith(locked);
    expect(onIncomeReceive).toHaveBeenCalledWith(locked);
    expect(onPay).not.toHaveBeenCalled();
  });

  it("SHOULD offer no check on an income projected by an investment series AND open its asset (spec 115)", () => {
    const projected = new TransactionUIModel(
      makeTransactionDTO({
        externalLock: "INVESTMENT",
        investmentAssetId: "asset-1",
        isProjected: true,
        paid: false,
        type: "INCOME",
      }),
    );
    const onIncomePress = jest.fn();

    render(
      <TransactionRow
        item={projected}
        onIncomePress={onIncomePress}
        onIncomeReceive={jest.fn()}
        onPress={jest.fn()}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowProjected));

    expect(screen.queryByTestId(transactionsTestIds.rowPay)).toBeNull();
    expect(onIncomePress).toHaveBeenCalledWith(projected);
  });

  it("SHOULD offer no check on a received income", () => {
    const received = new TransactionUIModel(
      makeTransactionDTO({
        externalLock: "INVESTMENT",
        paid: true,
        type: "INCOME",
      }),
    );

    render(
      <TransactionRow
        item={received}
        onIncomeReceive={jest.fn()}
        onPress={jest.fn()}
      />,
    );

    expect(screen.queryByTestId(transactionsTestIds.rowPay)).toBeNull();
  });
});

it("SHOULD show the translated adjustment label AND its own testID for a balance adjustment", () => {
  const onPress = jest.fn();
  const adjustment = new TransactionUIModel(
    makeTransactionDTO({
      description: "Balance adjustment",
      excludeFromTotals: true,
      id: "adj-1",
      systemKey: "BALANCE_ADJUSTMENT",
      type: "INCOME",
      value: "50.00",
    }),
  );

  render(<TransactionRow item={adjustment} onPress={onPress} />);

  expect(
    screen.getByTestId(transactionsTestIds.adjustmentRow),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("financial.transactions.adjustment"),
  ).toBeOnTheScreen();
  expect(screen.queryByTestId(transactionsTestIds.row)).toBeNull();
  fireEvent.press(screen.getByTestId(transactionsTestIds.adjustmentRow));
  expect(onPress).toHaveBeenCalledWith("adj-1");
});

describe("paid status (spec 033)", () => {
  function unpaid(date: Date) {
    return new TransactionUIModel(
      makeTransactionDTO({ date: date.toISOString(), paid: false }),
    );
  }

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 9, 15, 12));
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("SHOULD show the overdue badge AND the pay button for an unpaid past row, and call onPay", () => {
    const onPay = jest.fn();
    const item = unpaid(new Date(2026, 9, 10));

    render(<TransactionRow item={item} onPay={onPay} onPress={jest.fn()} />);

    expect(
      screen.getByTestId(transactionsTestIds.rowOverdue),
    ).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowPay));
    expect(onPay).toHaveBeenCalledWith(item);
  });

  it("SHOULD show the pay button WITHOUT the badge for an unpaid future row", () => {
    render(
      <TransactionRow
        item={unpaid(new Date(2026, 9, 20))}
        onPay={jest.fn()}
        onPress={jest.fn()}
      />,
    );

    expect(screen.queryByTestId(transactionsTestIds.rowOverdue)).toBeNull();
    expect(screen.getByTestId(transactionsTestIds.rowPay)).toBeOnTheScreen();
  });

  it("SHOULD show neither WHEN the row is paid", () => {
    render(
      <TransactionRow
        item={new TransactionUIModel(makeTransactionDTO({ paid: true }))}
        onPay={jest.fn()}
        onPress={jest.fn()}
      />,
    );

    expect(screen.queryByTestId(transactionsTestIds.rowPay)).toBeNull();
    expect(screen.queryByTestId(transactionsTestIds.rowOverdue)).toBeNull();
  });
});

describe("recurring series (spec 034)", () => {
  function recurring(overrides = {}) {
    return new TransactionUIModel(
      makeTransactionDTO({
        description: "Rent",
        id: "tx-r",
        occurrenceCount: 10,
        occurrenceNumber: 3,
        recurrenceFrequency: { interval: 1, unit: "MONTH" },
        recurrenceId: "series-1",
        ...overrides,
      }),
    );
  }

  it("SHOULD show the repeat icon AND the counter WHEN the series has an end date", () => {
    render(<TransactionRow item={recurring()} onPress={jest.fn()} />);

    expect(screen.getByText("Rent 3/10")).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionsTestIds.rowRecurring),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(transactionsTestIds.rowRepeat)).toBeOnTheScreen();
    expect(screen.queryByTestId(transactionsTestIds.row)).toBeNull();
  });

  it("SHOULD show the frequency in the subtitle AND no counter WHEN the series has no end date", () => {
    render(
      <TransactionRow
        item={recurring({ occurrenceCount: undefined })}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByText("Rent")).toBeOnTheScreen();
    expect(
      screen.getByText(/financial.recurrence.label.MONTH/),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the pay button AND the overdue badge on a real recurring row", () => {
    render(
      <TransactionRow
        item={recurring({
          date: new Date(2020, 0, 1).toISOString(),
          paid: false,
        })}
        onPay={jest.fn()}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByTestId(transactionsTestIds.rowPay)).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionsTestIds.rowOverdue),
    ).toBeOnTheScreen();
  });

  it("SHOULD mark a projected row, hide the pay button AND open it through onProjectedPress", () => {
    const onPress = jest.fn();
    const onProjectedPress = jest.fn();
    const item = recurring({ isProjected: true, paid: false });

    render(
      <TransactionRow
        item={item}
        onPay={jest.fn()}
        onPress={onPress}
        onProjectedPress={onProjectedPress}
      />,
    );

    expect(
      screen.getByTestId(transactionsTestIds.rowProjected),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionsTestIds.rowProjectedBadge),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(transactionsTestIds.rowPay)).toBeNull();

    fireEvent.press(screen.getByTestId(transactionsTestIds.rowProjected));

    expect(onProjectedPress).toHaveBeenCalledWith(item);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("SHOULD fall back to onPress WHEN a projected row has no projected handler", () => {
    const onPress = jest.fn();

    render(
      <TransactionRow
        item={recurring({ isProjected: true })}
        onPress={onPress}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowProjected));

    expect(onPress).toHaveBeenCalledWith("tx-r");
  });
});

it("SHOULD format the amount with the currency of the transaction (spec 040)", () => {
  const usd = new TransactionUIModel(
    makeTransactionDTO({ currency: "USD", value: "12.50" }),
  );

  render(<TransactionRow item={usd} onPress={jest.fn()} />);

  expect(screen.UNSAFE_getByType(AmountText).props.currency).toBe("USD");
});

describe("notes (spec 059)", () => {
  it("SHOULD show the note icon only WHEN the transaction has a note, and still open it on press", () => {
    const onPress = jest.fn();
    const noted = new TransactionUIModel(
      makeTransactionDTO({ id: "tx-9", notes: "Casa → Aeroporto" }),
    );

    render(<TransactionRow item={noted} onPress={onPress} />);

    expect(
      screen.getByTestId(transactionsTestIds.rowNoteIcon),
    ).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId(transactionsTestIds.row));
    expect(onPress).toHaveBeenCalledWith("tx-9");
  });

  it("SHOULD NOT show the icon WHEN there is no note", () => {
    setup();

    expect(screen.queryByTestId(transactionsTestIds.rowNoteIcon)).toBeNull();
  });
});

describe("pending rows (spec 061)", () => {
  const dto = makeTransactionDTO({ value: "12.50" });

  function renderPending(state: "deleting" | "saving") {
    const onPress = jest.fn();

    render(
      <TransactionRow
        item={new TransactionUIModel(dto, categories[0], state)}
        onPress={onPress}
      />,
    );

    return onPress;
  }

  it("SHOULD show the chip AND ignore a tap WHILE saving", () => {
    const onPress = renderPending("saving");

    expect(screen.getByTestId(transactionsTestIds.pendingChip)).toBeTruthy();
    expect(
      screen.getByText("financial.transactions.pending.saving"),
    ).toBeTruthy();
    fireEvent.press(screen.getByTestId(transactionsTestIds.row));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("SHOULD show Deleting AND ignore a tap WHILE deleting", () => {
    const onPress = renderPending("deleting");

    expect(
      screen.getByText("financial.transactions.pending.deleting"),
    ).toBeTruthy();
    fireEvent.press(screen.getByTestId(transactionsTestIds.row));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("memoized row (spec 087)", () => {
  const onPress = jest.fn();
  const onPay = jest.fn();

  function make(overrides: Parameters<typeof makeTransactionDTO>[0] = {}) {
    return new TransactionUIModel(
      makeTransactionDTO({ value: "12.50", ...overrides }),
      categories[0],
    );
  }

  // The row reads the translations once per render: the calls since the last reading count its renders.
  function renders() {
    const calls = jest.mocked(useTranslation).mock.calls.length;

    jest.mocked(useTranslation).mockClear();

    return calls;
  }

  function mount(item: TransactionUIModel, extra = {}) {
    const view = render(
      <TransactionRow item={item} onPay={onPay} onPress={onPress} {...extra} />,
    );

    renders();

    return {
      again: (next: TransactionUIModel, more = {}) => {
        view.rerender(
          <TransactionRow
            item={next}
            onPay={onPay}
            onPress={onPress}
            {...extra}
            {...more}
          />,
        );

        return renders();
      },
    };
  }

  it("SHOULD NOT render again WHEN the model is rebuilt from an equal DTO", () => {
    const { again } = mount(make());

    expect(again(make())).toBe(0);
  });

  it.each([
    ["amount", { value: "99.00" }],
    ["description", { description: "Other" }],
    ["paid status", { paid: false }],
    ["notes", { notes: "A note" }],
  ])("SHOULD render again WHEN the %s changes", (_name, overrides) => {
    const { again } = mount(make());

    expect(again(make(overrides))).toBeGreaterThan(0);
  });

  it("SHOULD render again WHEN the pending state changes", () => {
    const item = make();
    const { again } = mount(item);

    expect(again(item.withPendingState("saving"))).toBeGreaterThan(0);
  });

  it("SHOULD render again WHEN the category look changes", () => {
    const { again } = mount(make());
    const other = new TransactionUIModel(
      makeTransactionDTO({ value: "12.50" }),
      {
        ...categories[0],
        icon: "other-icon",
      },
    );

    expect(again(other)).toBeGreaterThan(0);
  });

  it("SHOULD render again WHEN a handler changes", () => {
    const item = make();
    const { again } = mount(item);

    expect(again(item, { onPress: jest.fn() })).toBeGreaterThan(0);
  });

  it("SHOULD call onAdjustmentPress with the item for an adjustment row", () => {
    const onAdjustmentPress = jest.fn();
    const adjustment = make({
      description: "Balance adjustment",
      systemKey: "BALANCE_ADJUSTMENT",
    });

    render(
      <TransactionRow
        item={adjustment}
        onAdjustmentPress={onAdjustmentPress}
        onPress={onPress}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.adjustmentRow));

    expect(onAdjustmentPress).toHaveBeenCalledWith(adjustment);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("transfer rows (spec 098)", () => {
  const transfer = {
    amountIn: "920.00",
    amountOut: "5000.00",
    counterpartHidden: false,
    currencyIn: "USD" as const,
    currencyOut: "BRL" as const,
    dateIn: new Date(2026, 10, 6).toISOString(),
    dateOut: new Date(2026, 10, 4).toISOString(),
    fromAccountId: "acc-1",
    toAccountId: "acc-2",
  };

  function transferRow(systemKey: string, overrides = {}) {
    return new TransactionUIModel(
      makeTransactionDTO({
        accountName: "Checking",
        paid: false,
        systemKey,
        transfer,
        transferCounterpartName: "Global",
        transferId: "transfer-1",
        type: systemKey === "TRANSFER_IN" ? "INCOME" : "EXPENSE",
        ...overrides,
      }),
      categories[0],
    );
  }

  it("SHOULD show the destination AND 'outside totals' on the out row, and open the transfer on press", () => {
    const onPress = jest.fn();
    const onTransferPress = jest.fn();
    const item = transferRow("TRANSFER_OUT");

    render(
      <TransactionRow
        item={item}
        onPress={onPress}
        onTransferPress={onTransferPress}
      />,
    );

    expect(
      screen.getByText(/list\.to \{"name":"Global"\} · Checking/),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionsTestIds.rowTransferOutside),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(transactionsTestIds.rowTransfer));

    expect(onTransferPress).toHaveBeenCalledWith(item);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("SHOULD show the origin AND the rate on the in row between currencies", () => {
    render(
      <TransactionRow item={transferRow("TRANSFER_IN")} onPress={jest.fn()} />,
    );

    expect(
      screen.getByText(/list\.from \{"name":"Global"\} · Checking/),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(transactionsTestIds.rowTransferRate),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the badge of an amount to inform on the out row", () => {
    render(
      <TransactionRow
        item={transferRow("TRANSFER_OUT", {
          transfer: { ...transfer, amountIn: undefined },
        })}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.getByTestId(transactionsTestIds.rowTransferPending),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(transactionsTestIds.rowTransferOutside),
    ).toBeNull();
  });

  it("SHOULD say 'other owner' for a hidden side AND 'removed account' WHEN the name is unknown", () => {
    const { rerender } = render(
      <TransactionRow
        item={transferRow("TRANSFER_OUT", {
          transfer: { ...transfer, counterpartHidden: true },
        })}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.getByText(/counterpartHidden.* · Checking/),
    ).toBeOnTheScreen();

    rerender(
      <TransactionRow
        item={transferRow("TRANSFER_OUT", {
          transferCounterpartName: undefined,
        })}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByText(/removedAccount.* · Checking/)).toBeOnTheScreen();
  });

  it("SHOULD leave the fee row as a plain row with its own subtitle AND press through onPress without a transfer handler", () => {
    const onPress = jest.fn();

    render(
      <TransactionRow item={transferRow("TRANSFER_FEE")} onPress={onPress} />,
    );

    expect(
      screen.queryByTestId(transactionsTestIds.rowTransferOutside),
    ).toBeNull();
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowTransfer));

    expect(onPress).toHaveBeenCalled();
  });
});

describe("investment rows (spec 102)", () => {
  function investmentRow(
    systemKey: "INVESTMENT_CONTRIBUTION" | "INVESTMENT_REDEMPTION",
  ) {
    return new TransactionUIModel(
      makeTransactionDTO({
        description: "ITSA4",
        excludeFromTotals: true,
        id: "inv-1",
        systemKey,
        type: systemKey === "INVESTMENT_CONTRIBUTION" ? "EXPENSE" : "INCOME",
        value: "5106.50",
      }),
    );
  }

  it.each([
    ["INVESTMENT_CONTRIBUTION", "investment.operation.BUY"],
    ["INVESTMENT_REDEMPTION", "investment.operation.SELL"],
  ] as const)(
    "SHOULD title a %s row with the verb AND the asset, outside the totals",
    (systemKey, verbKey) => {
      render(
        <TransactionRow item={investmentRow(systemKey)} onPress={jest.fn()} />,
      );

      expect(screen.getByText(`${verbKey} ITSA4`)).toBeOnTheScreen();
      expect(
        screen.getByTestId(transactionsTestIds.rowInvestmentOutside),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId(transactionsTestIds.rowInvestment),
      ).toBeOnTheScreen();
    },
  );

  it("SHOULD open the operation instead of the transaction form", () => {
    const onPress = jest.fn();
    const onInvestmentPress = jest.fn();
    const item = investmentRow("INVESTMENT_CONTRIBUTION");

    render(
      <TransactionRow
        item={item}
        onInvestmentPress={onInvestmentPress}
        onPress={onPress}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowInvestment));

    expect(onInvestmentPress).toHaveBeenCalledWith(item);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("SHOULD fall back to the form WHEN no investment handler is given AND not offer to pay", () => {
    const onPress = jest.fn();

    render(
      <TransactionRow
        item={investmentRow("INVESTMENT_REDEMPTION")}
        onPress={onPress}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowInvestment));

    expect(onPress).toHaveBeenCalledWith("inv-1");
    expect(screen.queryByTestId(transactionsTestIds.rowPay)).toBeNull();
  });
});

describe("estimated trip expense (spec 145 rule 16, 18)", () => {
  const estimated = new TransactionUIModel(
    makeTransactionDTO({
      estimated: true,
      id: "est-1",
      local: {
        fxRate: "6.123400",
        originalAmount: 3850,
        originalCurrency: "EUR",
      },
      value: "235.75",
    }),
  );

  it("SHOULD show the estimated badge AND the original amount with the rate under the value", () => {
    render(<TransactionRow item={estimated} onPress={jest.fn()} />);

    expect(
      screen.getByTestId(transactionsTestIds.estimatedBadge),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(transactionsTestIds.rowLocal)).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.expenses\.originalRate/),
    ).toBeOnTheScreen();
  });

  it("SHOULD confirm the real amount from the row action", () => {
    const onConfirmAmount = jest.fn();

    render(
      <TransactionRow
        item={estimated}
        onConfirmAmount={onConfirmAmount}
        onPress={jest.fn()}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowConfirmAmount));

    expect(onConfirmAmount).toHaveBeenCalledWith(estimated);
  });

  it("SHOULD show none of it for a regular row", () => {
    setup();

    expect(screen.queryByTestId(transactionsTestIds.estimatedBadge)).toBeNull();
    expect(screen.queryByTestId(transactionsTestIds.rowLocal)).toBeNull();
    expect(
      screen.queryByTestId(transactionsTestIds.rowConfirmAmount),
    ).toBeNull();
  });
});

describe("trip settlement row (spec 160 FR 23)", () => {
  const settlement = new TransactionUIModel(
    makeTransactionDTO({
      accountName: "Checking",
      externalLock: "TRIP_SETTLEMENT",
      id: "settle-tx",
      paid: true,
      tripId: "trip-1",
      type: "INCOME",
      value: "500.00",
    }),
  );

  it("SHOULD be read only: open the trip from the row AND from Edit in the trip, never the form", () => {
    const onPress = jest.fn();
    const onSettlementPress = jest.fn();

    render(
      <TransactionRow
        item={settlement}
        onPress={onPress}
        onSettlementPress={onSettlementPress}
      />,
    );
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowSettlement));
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowSettlementEdit));

    expect(onSettlementPress).toHaveBeenCalledTimes(2);
    expect(onSettlementPress).toHaveBeenCalledWith(settlement);
    expect(onPress).not.toHaveBeenCalled();
    expect(
      screen.getByText("financial.transactions.tripSettlement · Checking"),
    ).toBeOnTheScreen();
  });

  it("SHOULD fall back to onPress WHEN there is no settlement handler", () => {
    const onPress = jest.fn();

    render(<TransactionRow item={settlement} onPress={onPress} />);
    fireEvent.press(screen.getByTestId(transactionsTestIds.rowSettlement));

    expect(onPress).toHaveBeenCalledWith("settle-tx");
    expect(
      screen.queryByTestId(transactionsTestIds.rowSettlementEdit),
    ).toBeNull();
  });
});

describe("routine chip (spec 187 FR 8)", () => {
  it("SHOULD show the routine chip AFTER the trip chip WHEN the row is linked to a routine", () => {
    const item = new TransactionUIModel(
      makeTransactionDTO({
        routine: { color: "#EA580C", icon: "paw", name: "Mel's care" },
        routineId: "r-1",
        trip: { color: "#0C4A6E", icon: "airplane", name: "Portugal" },
        tripId: "trip-1",
      }),
    );

    render(<TransactionRow item={item} onPress={jest.fn()} />);

    const chip = screen.getByTestId("finance.transaction.routineChip.tx-1");
    const trip = screen.getByTestId(transactionsTestIds.tripChip);

    expect(chip).toBeOnTheScreen();
    expect(
      screen.getByText(/financial.transactions.routine.chip/),
    ).toBeOnTheScreen();
    expect(
      screen.toJSON() && JSON.stringify(screen.toJSON()).indexOf("tripChip"),
    ).toBeLessThan(JSON.stringify(screen.toJSON()).indexOf("routineChip.tx-1"));
    expect(trip).toBeOnTheScreen();
  });

  it("SHOULD show no chip WHEN the routine is not in the lookups", () => {
    render(
      <TransactionRow
        item={new TransactionUIModel(makeTransactionDTO({ routineId: "r-1" }))}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.queryByTestId("finance.transaction.routineChip.tx-1"),
    ).toBeNull();
  });
});
