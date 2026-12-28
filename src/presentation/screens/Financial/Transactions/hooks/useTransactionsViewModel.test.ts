import { act } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";
import queryName from "@tests/queryName";

import CategoryDTO from "@application/dto/financial/CategoryDTO";
import ProjectedOccurrenceDTO from "@application/dto/financial/ProjectedOccurrenceDTO";
import TransactionDTO from "@application/dto/financial/TransactionDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";

import { makeInvoice } from "../mocks/invoice.mocks";
import TransactionUIModel from "../models/TransactionUIModel";
import {
  accountsQuery,
  archivedFamily,
  balancesQuery,
  cardsQuery,
  dto,
  givenData,
  invoicesQuery,
  owners,
  ownersQuery,
  projectionsQuery,
  setup,
  spies,
  summaryQuery,
  transactionsQuery,
  ui,
} from "./mocks/useTransactionsViewModel.mocks";
import {
  fetchMonth,
  fetchProjections,
  monthCacheKey,
} from "./useTransactionsViewModel";

describe("fetchMonth (spec 080)", () => {
  it("SHOULD put the projected figures in the result of the month (fix-7 C)", async () => {
    spies.getMonth.mockResolvedValue({
      dailyBalances: { accounts: [], days: [], month: "2026-12" },
      invoices: [],
      items: [],
      projections: [],
      summary: {
        expense: 198000,
        income: 0,
        projectedExpense: 1342410,
        projectedIncome: 1611058,
        toPay: 0,
        toReceive: 0,
      },
    } as never);
    spies.getCategories.mockResolvedValue([]);

    const result = await fetchMonth(["user-id"], "2026-12", ["user-id"]);

    expect(result.summary.balance).toBe(70648);
  });

  it("SHOULD load the month of the scope owners in one request, the categories of every owner, AND join them", async () => {
    spies.getMonth.mockResolvedValue({
      dailyBalances: { accounts: [], days: [], month: "2026-10" },
      invoices: [],
      items: [dto("tx-1", new Date(2026, 9, 1))],
      projections: [],
      summary: {
        expense: 1000,
        income: 5000,
        projectedExpense: 0,
        projectedIncome: 0,
        toPay: 700,
        toReceive: 900,
      },
    } as never);
    const categories = [{ id: "cat-1", name: "Food" }] as never;
    spies.getCategories.mockResolvedValue(categories);

    const result = await fetchMonth(["user-id", "family-1"], "2026-10", [
      "user-id",
    ]);

    expect(spies.getOwners).not.toHaveBeenCalled();
    expect(spies.getMonth).toHaveBeenCalledWith({
      currency: "BRL",
      month: "2026-10",
      ownerIds: ["user-id"],
    });
    expect(spies.getCategories).toHaveBeenCalledWith(["user-id", "family-1"]);
    expect(spies.getTransactions).not.toHaveBeenCalled();
    expect(spies.getInvoices).not.toHaveBeenCalled();
    expect(spies.getBalances).not.toHaveBeenCalled();
    expect(spies.getSummary).not.toHaveBeenCalled();
    expect(result.items[0].id).toBe("tx-1");
    expect(result.categories).toEqual(categories);
    expect(result.summary).toMatchObject({ balance: 4000, income: 5000 });
  });
});

describe("fetchMonth currency (spec 103)", () => {
  it("SHOULD ask the month in the chosen currency", async () => {
    spies.getMonth.mockResolvedValue({
      dailyBalances: { accounts: [], days: [], month: "2026-10" },
      invoices: [],
      items: [],
      projections: [],
      summary: {
        expense: 0,
        income: 0,
        projectedExpense: 0,
        projectedIncome: 0,
        toPay: 0,
        toReceive: 0,
      },
    } as never);
    spies.getCategories.mockResolvedValue([]);

    await fetchMonth(["user-id"], "2026-10", ["user-id"], "USD");

    expect(spies.getMonth).toHaveBeenCalledWith({
      currency: "USD",
      month: "2026-10",
      ownerIds: ["user-id"],
    });
  });

  it("SHOULD put the currency in the month key, after the scope", () => {
    expect(monthCacheKey("2026-10", ["user-id"], [], "USD")).toEqual([
      ...financeKeys.transactions.list("2026-10"),
      "user-id",
      "USD",
    ]);
  });
});

describe("owners batch (spec 074)", () => {
  function enabledByKey() {
    const result: Record<string, boolean> = {};

    spies.useQuery.mock.calls.forEach(([options]) => {
      result[queryName(options.cacheKey)] =
        !!result[queryName(options.cacheKey)] || !!options.enabled;
    });

    return result;
  }

  it("SHOULD start the ONE month query as soon as the owners are known", () => {
    ownersQuery.withData(owners);
    transactionsQuery.reset();

    setup();

    expect(spies.ownerScopedQuery).toHaveBeenCalledTimes(1);
    expect(
      spies.useQuery.mock.calls.map(([o]) => queryName(o.cacheKey)),
    ).toEqual(expect.not.arrayContaining(["summary", "dailyBalances"]));
  });

  it("SHOULD NOT enable any data query WHILE the owners are loading", () => {
    setup();

    const enabled = Object.values(enabledByKey());

    expect(enabled.length).toBeGreaterThan(0);
    expect(enabled.every((value) => !value)).toBe(true);
  });
});

it("SHOULD default to the current month and list only its transactions grouped by day", () => {
  givenData([
    ui("this-month", new Date(2026, 9, 3)),
    ui("last-month", new Date(2026, 8, 30)),
  ]);

  const { result } = setup();

  expect(result.current.monthLabel).toBe("October 2026");
  expect(result.current.entries.map((e) => e.kind)).toEqual(["header", "item"]);
  expect(result.current.stickyIndices).toEqual([0]);
  expect(result.current.isEmptyMonth).toBe(false);
});

it("SHOULD move to the previous and next month (future months allowed)", () => {
  givenData([ui("sep", new Date(2026, 8, 30))]);
  const { result } = setup();

  act(() => result.current.onPreviousMonth());
  expect(result.current.monthLabel).toBe("September 2026");
  expect(result.current.entries).toHaveLength(2);

  act(() => result.current.onNextMonth());
  act(() => result.current.onNextMonth());
  expect(result.current.monthLabel).toBe("November 2026");
  expect(result.current.isEmptyMonth).toBe(true);
});

it("SHOULD select a month and year from the picker", () => {
  givenData([]);
  const { result } = setup();

  act(() => result.current.onMonthPickerOpen());
  expect(result.current.isMonthPickerOpen).toBe(true);
  act(() => result.current.onPickerYearChange(-1));
  act(() => result.current.onMonthSelect("2"));

  expect(result.current.monthLabel).toBe("March 2025");
  expect(result.current.isMonthPickerOpen).toBe(false);
});

function itemIds(entries: { key: string; kind: string }[]) {
  return entries.filter((e) => e.kind === "item").map((e) => e.key);
}

function items() {
  return [
    ui("exp", new Date(2026, 9, 1)),
    ui("inc", new Date(2026, 9, 2), "user-id", "INCOME"),
    ui("fam-exp", new Date(2026, 9, 3), "family-1"),
    ui("fam-inc", new Date(2026, 9, 4), "family-1", "INCOME"),
  ];
}

function lastMonthKey() {
  return spies.ownerScopedQuery.mock.calls.at(-1)![0].cacheKey;
}

it("SHOULD use the month query's key for the prefetch, owner ids last (spec 087)", () => {
  givenData([]);
  setup();

  const [scope] = lastMonthKey().slice(-2, -1);

  expect(monthCacheKey("2026-10", scope.split(","))).toEqual(lastMonthKey());
  // Under the month prefix every write refresh (spec 076) reaches a prefetched month too.
  expect(monthCacheKey("2026-09", ["user-id"], ["user-id"])).toEqual([
    ...financeKeys.transactions.list("2026-09"),
    "user-id",
    "BRL",
    "user-id",
  ]);
});

it("SHOULD combine owner and type filters, owner first", () => {
  givenData(items());
  const { result } = setup();

  act(() => result.current.onOwnerFilterChange("family-1"));
  act(() => result.current.onTypeFilterChange("EXPENSE"));

  expect(itemIds(result.current.entries)).toEqual(["item-fam-exp"]);
  expect(result.current.ownerFilter).toBe("family-1");
  expect(result.current.typeFilter).toBe("EXPENSE");
});

it("SHOULD filter by type alone and by owner alone", () => {
  givenData(items());
  const { result } = setup();

  act(() => result.current.onTypeFilterChange("INCOME"));
  expect(itemIds(result.current.entries)).toHaveLength(2);

  act(() => result.current.onTypeFilterChange("ALL"));
  act(() => result.current.onOwnerFilterChange("user-id"));
  expect(itemIds(result.current.entries)).toHaveLength(2);
});

it("SHOULD reset BOTH filters on clear", () => {
  givenData(items());
  const { result } = setup();
  act(() => result.current.onOwnerFilterChange("family-1"));
  act(() => result.current.onTypeFilterChange("INCOME"));

  act(() => result.current.onClearFilters());

  expect(result.current.ownerFilter).toBe("ALL");
  expect(result.current.typeFilter).toBe("ALL");
  expect(itemIds(result.current.entries)).toHaveLength(4);
});

it("SHOULD report a filtered empty state only WHEN the month has data but scope + type hide it", () => {
  givenData([ui("exp", new Date(2026, 9, 1))]);
  const { result } = setup();

  act(() => result.current.onTypeFilterChange("INCOME"));
  expect(result.current.isFilteredEmpty).toBe(true);
  expect(result.current.isEmptyMonth).toBe(false);

  act(() => result.current.onTypeFilterChange("ALL"));
  act(() => result.current.onOwnerFilterChange("family-1"));
  expect(result.current.isFilteredEmpty).toBe(true);
});

it("SHOULD keep both filters WHEN the month changes", () => {
  givenData(items());
  const { result } = setup();
  act(() => result.current.onOwnerFilterChange("family-1"));
  act(() => result.current.onTypeFilterChange("EXPENSE"));

  act(() => result.current.onPreviousMonth());

  expect(result.current.ownerFilter).toBe("family-1");
  expect(result.current.typeFilter).toBe("EXPENSE");
});

it("SHOULD build scope choices: All, Personal, families, and expose the personal owner id", () => {
  givenData([]);
  const { result } = setup();

  expect(result.current.scopeChoices.map((c) => c.value)).toEqual([
    "ALL",
    "user-id",
    "family-1",
  ]);
  expect(result.current.personalOwnerId).toBe("user-id");
  expect(result.current.monthName).toBe("October");
});

it("SHOULD summarize for the selected owner only and ignore the type filter", () => {
  givenData([]);
  const { result } = setup();

  act(() => result.current.onOwnerFilterChange("family-1"));
  act(() => result.current.onTypeFilterChange("EXPENSE"));

  expect(lastMonthKey()).toEqual([
    ...financeKeys.transactions.list("2026-10"),
    "family-1",
    "BRL",
  ]);
});

it("SHOULD summarize every owner WHEN the scope is All", () => {
  givenData([]);
  setup();

  expect(lastMonthKey()).toEqual([
    ...financeKeys.transactions.list("2026-10"),
    "user-id,family-1",
    "BRL",
  ]);
});

it("SHOULD fall back to All WHEN the selected family is no longer an owner", () => {
  givenData(items());
  const { rerender, result } = setup();
  act(() => result.current.onOwnerFilterChange("family-1"));

  ownersQuery
    .reset()
    .withData(owners.filter((owner) => owner.id === "user-id"));
  rerender({});

  expect(result.current.ownerFilter).toBe("ALL");
  expect(itemIds(result.current.entries)).toHaveLength(4);
  expect(lastMonthKey()).toEqual([
    ...financeKeys.transactions.list("2026-10"),
    "user-id",
    "BRL",
  ]);
});

it("SHOULD render only the All scope WHEN the user has no personal owner or families", () => {
  transactionsQuery.withData({ items: [] });
  ownersQuery.withData([]);
  summaryQuery.withData({
    balance: 0,
    expense: 0,
    income: 0,
    toPay: 0,
    toReceive: 0,
  });
  const { result } = setup();

  expect(result.current.scopeChoices.map((c) => c.value)).toEqual(["ALL"]);
  expect(result.current.personalOwnerId).toBeUndefined();
});

it("SHOULD expose the summary in cents and the loading and error states", () => {
  givenData([]);
  expect(setup().result.current.summary).toEqual({
    balanceCents: 4000,
    expenseCents: 1000,
    inboxCount: 0,
    inboxExpenseCents: 0,
    inboxIncomeCents: 0,
    incomeCents: 5000,
    projectedExpenseCents: 0,
    projectedIncomeCents: 0,
    toPayCents: 700,
    toReceiveCents: 900,
  });

  transactionsQuery.reset().withIsFetching(true);
  expect(setup().result.current.isLoading).toBe(true);

  transactionsQuery.reset().withError();
  expect(setup().result.current.errorMessage).toBeDefined();

  givenData([]);
  summaryQuery.withError();
  expect(setup().result.current.summaryError).toBe(true);
});

it("SHOULD open the form with the scope owner WHEN one owner is selected (spec 050)", () => {
  givenData([]);
  const { result } = setup();

  act(() => result.current.onOwnerFilterChange("family-1"));
  act(() => result.current.onAddPress());

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    { ownerId: "family-1" },
  );
});

it("SHOULD open the form to add and the edit sheet for a row", () => {
  givenData([]);
  const { result } = setup();

  result.current.onAddPress();
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    undefined,
  );

  result.current.onRowPress("tx-1");
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    { id: "tx-1" },
  );
});

describe("stored projected purchases of the invoice line (fix-2)", () => {
  function purchase(recurrenceId?: string) {
    return {
      amountCents: 800,
      categoryIcon: "x",
      categoryName: "Subscriptions",
      date: new Date(2026, 9, 25),
      description: "Youtube Premium",
      id: "purchase-3",
      prepaid: false,
      projected: true,
      recurrenceId,
    };
  }

  it("SHOULD open the confirm sheet with the shared params", () => {
    givenData([]);
    const { result } = setup();

    act(() =>
      result.current.onStoredProjectedConfirm(
        makeInvoice(),
        purchase("series-1"),
      ),
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "confirm_projected",
      {
        creditCardId: "card-1",
        date: "2026-10-25",
        description: "Youtube Premium",
        id: "purchase-3",
        recurring: "1",
        value: "800",
      },
    );
  });

  it("SHOULD not flag a purchase without a series as recurring", () => {
    givenData([]);
    const { result } = setup();

    act(() =>
      result.current.onStoredProjectedConfirm(makeInvoice(), purchase()),
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "confirm_projected",
      expect.objectContaining({ recurring: undefined }),
    );
  });
});

it("SHOULD open the transfer of a transfer row AND show the read-only notice WHEN the other side is hidden (spec 098)", () => {
  givenData([]);
  const { result } = setup();
  function row(counterpartHidden: boolean) {
    return {
      dto: { transferId: "transfer-1" },
      isTransferReadOnly: counterpartHidden,
    } as never;
  }

  act(() => result.current.onTransferPress(row(false)));
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    { transferId: "transfer-1" },
  );

  modalNavigation.openModal.mockClear();
  act(() => result.current.onTransferPress(row(true)));
  expect(modalNavigation.openModal).not.toHaveBeenCalled();
  expect(result.current.toastVisible).toBe(true);
});

it("SHOULD open the operation of an investment row on the asset detail (spec 102)", async () => {
  givenData([]);
  spies.getOperationLink.mockResolvedValueOnce({
    assetId: "asset-1",
    operationId: "op-1",
  });
  const { result } = setup();

  await act(async () => {
    await result.current.onInvestmentPress({ id: "tx-9" } as never);
  });

  expect(spies.getOperationLink).toHaveBeenCalledWith("tx-9");
  expect(spies.push).toHaveBeenCalledWith(
    "/investments/asset/asset-1?operation=op-1",
  );
});

it("SHOULD open the income modal of a locked income row (spec 107)", async () => {
  givenData([]);
  spies.getIncomeLink.mockResolvedValueOnce({
    assetId: "asset-1",
    incomeId: "income-1",
  });
  const { result } = setup();

  await act(async () => {
    await result.current.onIncomePress({ dto: {}, id: "tx-9" } as never);
  });

  expect(spies.getIncomeLink).toHaveBeenCalledWith("tx-9");
  expect(modalNavigation.openModal).toHaveBeenCalledWith("investment_income", {
    assetId: "asset-1",
    id: "income-1",
  });
});

it("SHOULD open the asset of an income projected by an investment series without asking for a link (spec 115)", async () => {
  givenData([]);
  const { result } = setup();

  await act(async () => {
    await result.current.onIncomePress({
      dto: { investmentAssetId: "asset-1" },
      id: "projected-series-1-24",
    } as never);
  });

  expect(spies.push).toHaveBeenCalledWith("/investments/asset/asset-1");
  expect(spies.getIncomeLink).not.toHaveBeenCalled();
});

it("SHOULD open the receive modal from the check of a locked income row (spec 107)", async () => {
  givenData([]);
  spies.getIncomeLink.mockResolvedValueOnce({
    assetId: "asset-1",
    incomeId: "income-1",
  });
  const { result } = setup();

  await act(async () => {
    await result.current.onIncomeReceive({ id: "tx-9" } as never);
  });

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "investment_income_receive",
    { id: "income-1" },
  );
});

it("SHOULD open nothing WHEN the locked row has no income any more (spec 107)", async () => {
  givenData([]);
  spies.getIncomeLink.mockResolvedValue(undefined);
  const { result } = setup();

  await act(async () => {
    await result.current.onIncomePress({ dto: {}, id: "tx-9" } as never);
    await result.current.onIncomeReceive({ id: "tx-9" } as never);
  });

  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});

it("SHOULD stay put WHEN the investment row has no operation any more", async () => {
  givenData([]);
  spies.getOperationLink.mockResolvedValueOnce(undefined);
  const { result } = setup();

  await act(async () => {
    await result.current.onInvestmentPress({ id: "tx-9" } as never);
  });

  expect(spies.push).not.toHaveBeenCalled();
});

it("SHOULD refetch only the stale queries WHEN the screen is focused", () => {
  givenData([]);
  spies.isFocused.mockReturnValue(true);

  setup();

  expect(spies.refetchStale).toHaveBeenCalledWith([
    financeKeys.transactions.list(),
    financeKeys.invoices.list(),
    financeKeys.projections.list(),
    financeKeys.transactionsFiltered.list(),
  ]);
  expect(transactionsQuery.value.refetch).not.toHaveBeenCalled();
});

it("SHOULD NOT refetch WHEN the screen is not focused", () => {
  givenData([]);

  setup();

  expect(spies.refetchStale).not.toHaveBeenCalled();
});

describe("card invoices (spec 029)", () => {
  it("SHOULD NOT treat the month as empty WHEN it only has a card invoice", () => {
    givenData([]);
    invoicesQuery.withData([makeInvoice({ listDate: "2026-10-12" })]);

    const { result } = setup();

    expect(result.current.isEmptyMonth).toBe(false);
    expect(result.current.entries.map((entry) => entry.kind)).toEqual([
      "header",
      "invoice",
    ]);
  });

  it("SHOULD hide card purchases from the account rows", () => {
    const purchase = new TransactionUIModel(
      new TransactionDTO({
        ...dto("purchase", new Date(2026, 9, 3)),
        accountId: undefined,
        creditCardId: "card-1",
      }),
    );
    givenData([ui("tx-1", new Date(2026, 9, 2)), purchase]);

    expect(
      setup().result.current.entries.filter((e) => e.kind === "item"),
    ).toHaveLength(1);
  });

  it("SHOULD hide the invoice for the Income filter, show a filtered-empty state AND restore it", () => {
    givenData([]);
    invoicesQuery.withData([makeInvoice({ listDate: "2026-10-12" })]);
    const { result } = setup();

    act(() => result.current.onTypeFilterChange("INCOME"));

    expect(result.current.entries).toEqual([]);
    expect(result.current.isFilteredEmpty).toBe(true);

    act(() => result.current.onTypeFilterChange("ALL"));
    expect(result.current.entries).toHaveLength(2);
  });

  it("SHOULD keep the account rows AND flag the error WHEN the invoices request fails", () => {
    givenData([ui("tx-1", new Date(2026, 9, 2))]);
    invoicesQuery.withError();

    const { result } = setup();

    expect(result.current.invoicesError).toBe(true);
    expect(
      result.current.entries.filter((e) => e.kind === "item"),
    ).toHaveLength(1);
  });

  it("SHOULD expand one invoice at a time AND open the detail route", () => {
    givenData([]);
    const invoice = makeInvoice({ listDate: "2026-10-12" });
    invoicesQuery.withData([invoice]);
    const { result } = setup();

    act(() => result.current.onInvoiceToggle(invoice.id));
    expect(result.current.expandedInvoiceId).toBe(invoice.id);
    act(() => result.current.onInvoiceToggle(invoice.id));
    expect(result.current.expandedInvoiceId).toBeUndefined();

    act(() => result.current.onInvoiceOpen(invoice));
    expect(modalNavigation.openModal).toHaveBeenCalledWith("invoice_detail", {
      cardId: "card-1",
      month: "2026-10",
    });
  });
});

describe("projected occurrences (spec 034)", () => {
  function projectedDto(overrides = {}) {
    return new ProjectedOccurrenceDTO({
      accountId: "account-id",
      accountName: "Checking",
      category: "Food",
      categoryId: "cat-1",
      date: new Date(2026, 10, 5).toISOString(),
      description: "Rent",
      frequency: { interval: 1, unit: "MONTH" },
      occurrenceCount: 12,
      occurrenceNumber: 2,
      owner: "USER",
      ownerId: "user-id",
      recurrenceId: "series-1",
      type: "EXPENSE",
      value: "2000.00",
      ...overrides,
    });
  }

  describe("fetchProjections", () => {
    it("SHOULD turn account occurrences into muted rows with their category AND group card ones by invoice", async () => {
      spies.getCategories.mockResolvedValue([
        new CategoryDTO({
          icon: "food",
          iconColor: "#F59E0B",
          id: "cat-1",
          name: "Food",
          owner: "USER",
          ownerId: "user-id",
          type: "EXPENSE",
        }),
      ]);
      spies.getProjections.mockResolvedValue([
        projectedDto(),
        projectedDto({
          creditCardColor: "#112233",
          creditCardId: "card-1",
          creditCardLastDigits: "1234",
          creditCardTitle: "Main card",
          invoiceListDate: "2026-12-10",
          invoiceMonth: "2026-11",
          occurrenceNumber: 2,
        }),
        projectedDto({
          creditCardId: "card-1",
          creditCardTitle: "Main card",
          invoiceListDate: "2026-12-10",
          invoiceMonth: "2026-11",
          occurrenceNumber: 3,
        }),
        // A card occurrence without its invoice day cannot be placed: it is left out.
        projectedDto({ creditCardId: "card-1" }),
      ]);

      const result = await fetchProjections("2026-11", "2026-12", ["user-id"]);

      expect(spies.getProjections).toHaveBeenCalledWith({
        from: "2026-11",
        ownerIds: ["user-id"],
        to: "2026-12",
      });
      expect(result.accountItems).toHaveLength(1);
      expect(result.accountItems[0]).toMatchObject({
        categoryIcon: "food",
        isProjected: true,
      });
      expect(result.cardGroups).toHaveLength(1);
      expect(result.cardGroups[0]).toMatchObject({
        card: {
          color: "#112233",
          id: "card-1",
          lastDigits: "1234",
          title: "Main card",
        },
        listDate: "2026-12-10",
        referenceMonth: "2026-11",
      });
      expect(result.cardGroups[0].items).toHaveLength(2);
    });

    it("SHOULD mark the legs of a projected transfer as outside the totals (fix-7)", async () => {
      spies.getCategories.mockResolvedValue([]);
      spies.getProjections.mockResolvedValue([
        projectedDto({ transferSide: "OUT" }),
        projectedDto(),
      ]);

      const result = await fetchProjections("2026-11", "2026-11", ["user-id"]);

      expect(result.accountItems.map((item) => item.excludeFromTotals)).toEqual(
        [true, false],
      );
    });

    it("SHOULD give a card without data neutral defaults", async () => {
      spies.getCategories.mockResolvedValue([]);
      spies.getProjections.mockResolvedValue([
        projectedDto({
          creditCardId: "card-1",
          invoiceListDate: "2026-12-10",
          invoiceMonth: "2026-11",
        }),
      ]);

      const result = await fetchProjections("2026-11", "2026-11", ["user-id"]);

      expect(result.cardGroups[0].card).toMatchObject({ color: "", title: "" });
    });
  });

  it("SHOULD show the projected rows of a month after the current one AND not in the current month", () => {
    givenData([]);
    projectionsQuery.withData({
      accountItems: [
        new TransactionUIModel(projectedDto().toTransactionDTO()),
        new TransactionUIModel(
          projectedDto({
            date: new Date(2026, 11, 5).toISOString(),
            occurrenceNumber: 3,
          }).toTransactionDTO(),
        ),
      ],
      cardGroups: [],
    });
    const { result } = setup();

    // October 2026 (current): projections are not part of it.
    expect(
      result.current.entries.filter((e) => e.kind === "item"),
    ).toHaveLength(0);

    act(() => result.current.onNextMonth());

    const items = result.current.entries.filter((e) => e.kind === "item");

    expect(items).toHaveLength(1);
    expect(result.current.isEmptyMonth).toBe(false);
  });

  it("SHOULD put the projected card purchases on the invoice of the month, carrying the real one", () => {
    givenData([]);
    invoicesQuery.withData([
      makeInvoice({ listDate: "2026-11-12", referenceMonth: "2026-10" }),
    ]);
    projectionsQuery.withData({
      accountItems: [],
      cardGroups: [
        {
          card: {
            color: "#2B3A8C",
            id: "card-1",
            lastDigits: "1234",
            owner: "USER" as never,
            ownerId: "user-id",
            title: "Main card",
          },
          items: [
            new TransactionUIModel(
              projectedDto({
                creditCardId: "card-1",
                invoiceListDate: "2026-11-12",
                invoiceMonth: "2026-10",
              }).toTransactionDTO(),
            ),
          ],
          listDate: "2026-11-12",
          referenceMonth: "2026-10",
        },
        {
          card: {
            color: "#2B3A8C",
            id: "card-1",
            owner: "USER" as never,
            ownerId: "user-id",
            title: "Main card",
          },
          items: [],
          listDate: "2026-12-12",
          referenceMonth: "2026-11",
        },
      ],
    });
    const { result } = setup();

    act(() => result.current.onNextMonth());

    const lines = result.current.entries.filter((e) => e.kind === "invoice");

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ invoice: { includesProjected: true } });
  });

  it("SHOULD open a projected occurrence by series, number and month", () => {
    givenData([]);
    const { result } = setup();
    const item = new TransactionUIModel(projectedDto().toTransactionDTO());

    act(() => result.current.onProjectedPress(item));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      {
        month: "2026-11",
        occurrenceNumber: "2",
        recurrenceId: "series-1",
      },
    );
  });

  it("SHOULD open the confirm dialog of an estimated row with what it shows (spec 145 rule 18)", () => {
    givenData([]);
    const { result } = setup();
    const item = new TransactionUIModel(
      new TransactionDTO({
        accountId: "a1",
        accountName: "Visa",
        category: "Food",
        categoryId: "food",
        date: new Date(2027, 3, 14).toISOString(),
        description: "Jantar",
        estimated: true,
        id: "tx-est",
        local: {
          fxRate: "6.123400",
          originalAmount: 3850,
          originalCurrency: "EUR",
        },
        owner: "USER",
        ownerId: "user-id",
        type: "EXPENSE",
        value: "235.75",
      } as never),
    );

    act(() => result.current.onConfirmAmount(item));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "confirm_transaction_amount",
      {
        date: expect.stringMatching(/^2027-04-1[34]$/),
        description: "Jantar",
        estimatedCents: "23575",
        fxRate: "6.123400",
        id: "tx-est",
        originalAmount: "3850",
        originalCurrency: "EUR",
        sourceName: "Visa",
      },
    );
  });

  it("SHOULD NOT open the confirm dialog for a row without local currency", () => {
    givenData([]);
    const { result } = setup();

    act(() =>
      result.current.onConfirmAmount(
        new TransactionUIModel(projectedDto().toTransactionDTO()),
      ),
    );

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
  });

  it("SHOULD refresh the month with ONE refetch, the current or a future one", () => {
    givenData([]);
    const { result } = setup();

    act(() => result.current.onRefresh());
    expect(transactionsQuery.value.refetch).toHaveBeenCalledTimes(1);

    act(() => result.current.onNextMonth());
    act(() => result.current.onRefresh());
    expect(transactionsQuery.value.refetch).toHaveBeenCalledTimes(2);
    expect(projectionsQuery.value.refetch).not.toHaveBeenCalled();
  });
});

describe("day balances (spec 035)", () => {
  const views = new Map([
    [
      "2026-10-03",
      { accounts: [], cardsDueCents: 0, projected: false, totalCents: 5000 },
    ],
  ]);

  it("SHOULD put the balance on the header AND expand the lines on toggle, one day at a time", () => {
    givenData([ui("a", new Date(2026, 9, 3)), ui("b", new Date(2026, 9, 4))]);
    balancesQuery.withData(views);
    const { result } = setup();

    expect(
      result.current.entries.find(
        (entry) => entry.kind === "header" && entry.dateKey === "2026-10-03",
      ),
    ).toMatchObject({ balanceCents: 5000 });

    act(() => result.current.onDayToggle("2026-10-03"));
    expect(result.current.expandedDayKey).toBe("2026-10-03");

    act(() => result.current.onDayToggle("2026-10-04"));
    expect(result.current.expandedDayKey).toBe("2026-10-04");

    act(() => result.current.onDayToggle("2026-10-04"));
    expect(result.current.expandedDayKey).toBeUndefined();
  });

  it("SHOULD collapse the day WHEN the month changes", () => {
    givenData([ui("a", new Date(2026, 9, 3))]);
    balancesQuery.withData(views);
    const { result } = setup();

    act(() => result.current.onDayToggle("2026-10-03"));
    act(() => result.current.onNextMonth());

    expect(result.current.expandedDayKey).toBeUndefined();
  });

  it("SHOULD follow the scope filter in the month key AND ignore the type filter", () => {
    givenData([ui("a", new Date(2026, 9, 3))]);
    balancesQuery.withData(views);
    const { result } = setup();

    act(() => result.current.onTypeFilterChange("INCOME"));
    expect(lastMonthKey()).toEqual([
      ...financeKeys.transactions.list("2026-10"),
      "user-id,family-1",
      "BRL",
    ]);

    act(() => result.current.onOwnerFilterChange("family-1"));
    expect(lastMonthKey()).toEqual([
      ...financeKeys.transactions.list("2026-10"),
      "family-1",
      "BRL",
    ]);
  });
});

describe("favorite account (spec 094)", () => {
  const views = new Map([
    [
      "2026-10-03",
      {
        accounts: [
          { accountId: "other", balanceCents: 10, icon: "bank", name: "Other" },
          { accountId: "fav", balanceCents: 20, icon: "bank", name: "Main" },
        ],
        cardsDueCents: 0,
        projected: false,
        totalCents: 30,
      },
    ],
  ]);

  function account(over: Record<string, unknown> = {}) {
    return {
      currency: "BRL",
      id: "fav",
      isFavorite: true,
      name: "Main",
      ownerId: "user-id",
      status: "ACTIVE",
      ...over,
    };
  }

  it("SHOULD share the cached accounts of the filters and forms", async () => {
    givenData([ui("a", new Date(2026, 9, 3))]);
    setup();

    const call = spies.useQuery.mock.calls.find(
      ([options]) =>
        (options as { cacheKey: string[] }).cacheKey[1] === "accounts",
    )?.[0] as { cacheKey: string[]; fetch: () => Promise<unknown> };

    expect(call.cacheKey).toEqual(["finance", "accounts", "raw"]);
    await call.fetch();
    expect(spies.getAccounts).toHaveBeenCalledWith(["user-id", "family-1"]);
  });

  it("SHOULD expose the favorite AND list it first in the expanded day", () => {
    givenData([ui("a", new Date(2026, 9, 3))]);
    balancesQuery.withData(views);
    accountsQuery.withData([account()]);
    const { result } = setup();

    expect(result.current.favorite).toEqual({ id: "fav", name: "Main" });

    act(() => result.current.onDayToggle("2026-10-03"));

    expect(
      result.current.entries
        .filter((entry) => entry.kind === "balanceLine")
        .map((entry) => entry.kind === "balanceLine" && entry.accountId),
    ).toEqual(["fav", "other"]);
  });

  it("SHOULD expose no favorite WHEN it is out of the owner scope OR archived", () => {
    givenData([ui("a", new Date(2026, 9, 3))]);
    accountsQuery.withData([account({ ownerId: "user-id" })]);
    const { result } = setup();

    act(() => result.current.onOwnerFilterChange("family-1"));
    expect(result.current.favorite).toBeUndefined();

    accountsQuery.withData([account({ status: "ARCHIVED" })]);
    expect(setup().result.current.favorite).toBeUndefined();
  });
});

describe("favorite month summary columns (spec 094.2)", () => {
  function account(over: Record<string, unknown> = {}) {
    return {
      currency: "BRL",
      id: "fav",
      isFavorite: true,
      name: "Main",
      ownerId: "user-id",
      status: "ACTIVE",
      ...over,
    };
  }

  function given(accounts: unknown[]) {
    givenData([ui("a", new Date(2026, 9, 3))]);
    accountsQuery.withData(accounts);
    cardsQuery.withData([]);
  }

  it("SHOULD build the favorite column and the muted total column", () => {
    given([account(), account({ id: "other", isFavorite: false })]);
    const { result } = setup();

    expect(result.current.summaryColumns?.map((c) => c.key)).toEqual([
      "favorite",
      "total",
    ]);
    expect(result.current.summaryColumns?.[1]).toMatchObject({
      emphasis: "muted",
      values: { balanceCents: 4000, incomeCents: 5000, toPayCents: 700 },
    });
  });

  it("SHOULD build ONE column WHEN the favorite is the only account of the scope", () => {
    given([account()]);

    expect(setup().result.current.summaryColumns?.map((c) => c.key)).toEqual([
      "favorite",
    ]);
  });

  it("SHOULD expose no columns WHEN there is no favorite, it is archived or in another currency", () => {
    given([account({ isFavorite: false })]);
    expect(setup().result.current.summaryColumns).toBeUndefined();

    given([account({ status: "ARCHIVED" })]);
    expect(setup().result.current.summaryColumns).toBeUndefined();

    given([account({ currency: "USD" })]);
    expect(setup().result.current.summaryColumns).toBeUndefined();
  });

  it("SHOULD share the cached cards of the filters and forms", async () => {
    given([account()]);
    setup();

    const call = spies.useQuery.mock.calls.find(
      ([options]) =>
        (options as { cacheKey: string[] }).cacheKey[1] === "creditCards",
    )?.[0] as { cacheKey: string[]; enabled: boolean };

    expect(call.cacheKey).toEqual(["finance", "creditCards", "raw"]);
    expect(call.enabled).toBe(true);
  });
});

describe("archived family (spec 042)", () => {
  const withArchived = [owners[0], archivedFamily("family-1")];

  it("SHOULD leave the archived family out of All AND of the summary", () => {
    givenData(items(), withArchived);
    const { result } = setup();

    expect(itemIds(result.current.entries)).toEqual(["item-inc", "item-exp"]);
    expect(lastMonthKey()).toEqual([
      ...financeKeys.transactions.list("2026-10"),
      "user-id",
      "BRL",
    ]);
    expect(result.current.readOnly).toBe(false);
  });

  it("SHOULD show its data read-only WHEN it is selected, replacing the actions by the toast", () => {
    givenData(items(), withArchived);
    const { result } = setup();

    act(() => result.current.onOwnerFilterChange("family-1"));

    expect(itemIds(result.current.entries)).toEqual([
      "item-fam-inc",
      "item-fam-exp",
    ]);
    expect(result.current.readOnly).toBe(true);

    act(() => {
      result.current.onAddPress();
      result.current.onRowPress("item-fam-exp");
      result.current.onStoredProjectedConfirm(makeInvoice(), {
        amountCents: 800,
        categoryIcon: "x",
        categoryName: "Subscriptions",
        date: new Date(2026, 9, 25),
        description: "Youtube Premium",
        id: "purchase-3",
        prepaid: false,
        projected: true,
      });
    });

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    expect(result.current.toastVisible).toBe(true);
  });

  it("SHOULD keep the row handlers' identity AND still respect the scope of the latest render (spec 087)", () => {
    givenData(items(), withArchived);
    const { result } = setup();
    const { onInvoiceToggle, onProjectedPress, onRowPress } = result.current;

    act(() => result.current.onOwnerFilterChange("family-1"));

    expect(result.current.onRowPress).toBe(onRowPress);
    expect(result.current.onProjectedPress).toBe(onProjectedPress);
    expect(result.current.onInvoiceToggle).toBe(onInvoiceToggle);
    act(() => onRowPress("item-fam-exp"));
    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    expect(result.current.toastVisible).toBe(true);

    act(() => result.current.onOwnerFilterChange("ALL"));
    act(() => onRowPress("item-exp"));
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "add_new_transaction",
      { id: "item-exp" },
    );
  });

  it("SHOULD report an empty month (not a filtered one) WHEN only the archived family has data in All", () => {
    givenData([items()[2]], withArchived);
    const { result } = setup();

    expect(result.current.isEmptyMonth).toBe(true);
    expect(result.current.isFilteredEmpty).toBe(false);

    act(() => result.current.onOwnerFilterChange("family-1"));

    expect(result.current.isEmptyMonth).toBe(false);
  });
});

describe("month-scoped list (spec 075)", () => {
  function listOptions() {
    return spies.ownerScopedQuery.mock.calls.at(-1)![0];
  }

  it("SHOULD key the list by month AND keep the previous month while another loads", () => {
    setup();

    expect(listOptions().cacheKey).toEqual([
      ...financeKeys.transactions.list(),
      "2026-10",
      "",
      "BRL",
    ]);
    expect(listOptions().keepPreviousData).toBe(true);
  });

  it("SHOULD load the month with ONE request for the scope owners", async () => {
    givenData([]);
    spies.getMonth.mockResolvedValue({
      dailyBalances: { accounts: [], days: [], month: "2026-10" },
      invoices: [],
      items: [],
      projections: [],
      summary: {
        expense: 0,
        income: 0,
        projectedExpense: 0,
        projectedIncome: 0,
        toPay: 0,
        toReceive: 0,
      },
    } as never);
    spies.getCategories.mockResolvedValue([]);
    setup();

    await listOptions().fetch([
      { id: "user-id", name: "Alice Test", type: "USER" },
      { id: "family-1", name: "Test Family", type: "FAMILY" },
    ] as never);

    expect(spies.getMonth).toHaveBeenCalledTimes(1);
    expect(spies.getMonth).toHaveBeenCalledWith({
      currency: "BRL",
      locale: "en-US",
      month: "2026-10",
      ownerIds: ["user-id", "family-1"],
    });
    expect(spies.getTransactions).not.toHaveBeenCalled();
  });

  it("SHOULD key the next month by that month", () => {
    givenData([]);
    const { result } = setup();

    act(() => result.current.onNextMonth());

    expect(listOptions().cacheKey).toEqual([
      ...financeKeys.transactions.list(),
      "2026-11",
      "user-id,family-1",
      "BRL",
    ]);
  });

  it("SHOULD keep the skeleton WHILE another month shows the previous one as placeholder", () => {
    givenData([ui("tx-1", new Date(2026, 9, 2))]);
    transactionsQuery.withIsPlaceholderData(true);

    const { result } = setup();

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isRefreshing).toBe(false);
  });

  it("SHOULD show the error WHEN the month fails to load", () => {
    transactionsQuery.withError();

    const { result } = setup();

    expect(result.current.isLoading).toBe(false);
    expect(result.current.errorMessage).toBeDefined();
  });
});

it("SHOULD open the settlements of the trip from a settlement row (spec 160 FR 23)", () => {
  givenData([]);

  const { result } = setup();

  act(() => {
    result.current.onSettlementPress({ dto: { tripId: "trip-9" } } as never);
    result.current.onSettlementPress({ dto: {} } as never);
  });

  expect(spies.push).toHaveBeenCalledTimes(1);
  expect(spies.push).toHaveBeenCalledWith(
    "/travel/trip/trip-9/split?tab=settlements",
  );
});
