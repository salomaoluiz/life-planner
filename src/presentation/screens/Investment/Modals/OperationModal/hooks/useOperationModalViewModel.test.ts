import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import AccountDTO from "@application/dto/financial/AccountDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { InvestmentNegativePosition } from "@domain/entities/errors";
import { AccountType } from "@domain/entities/financial/AccountEntity";
import {
  InvestmentAssetClass,
  InvestmentAssetStatus,
  InvestmentFeeKind,
} from "@domain/entities/investment/enums";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import {
  makeAsset,
  makeDetail,
  makeEventOperation,
  makeFixedIncome,
  makeFixedIncomeDetail,
  makeOperation,
  owners,
} from "@screens/Investment/mocks/fixtures";

import useOperationModalViewModel from "./useOperationModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwnerScopedQuery");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    createInvestmentOperationUseCase: {
      execute: jest.fn(),
      uniqueName: "create",
    },
    deleteInvestmentOperationUseCase: {
      execute: jest.fn(),
      uniqueName: "delete",
    },
    getFinancialAccountsUseCase: { execute: jest.fn(), uniqueName: "accounts" },
    getInvestmentAssetUseCase: { execute: jest.fn(), uniqueName: "get" },
    updateInvestmentOperationUseCase: {
      execute: jest.fn(),
      uniqueName: "update",
    },
  },
}));

interface AccountsData {
  accounts: AccountDTO[];
  owners: OwnerDTO[];
}

function account(
  id: string,
  name: string,
  overrides: Partial<ConstructorParameters<typeof AccountDTO>[0]> = {},
) {
  return new AccountDTO({
    balance: 0,
    icon: "bank",
    id,
    name,
    owner: "USER",
    ownerId: "user-1",
    status: "ACTIVE",
    ...overrides,
  });
}

const detailQuery = new UseQueryFixture<InvestmentAssetDetail>();
const accountsQuery = new UseQueryFixture<AccountsData>();
const createMutation = new UseMutationFixture();
const updateMutation = new UseMutationFixture();
const deleteMutation = new UseMutationFixture();

const seriesQuery = new UseQueryFixture();
const plannedQuery = new UseQueryFixture();

const spies = {
  params: jest.mocked(useLocalSearchParams),
  useMutation: jest.mocked(useMutation),
  useOwnerScoped: jest.mocked(useOwnerScopedQuery),
  useQuery: jest.mocked(useQuery),
};

beforeEach(() => {
  jest.clearAllMocks();
  detailQuery.reset().withData(makeDetail());
  accountsQuery.reset().withData({
    accounts: [
      account("acc-z", "Zeta"),
      account("acc-1", "Main"),
      account("acc-bk", "Broker", { type: AccountType.BROKERAGE }),
      account("acc-usd", "Dollar", { currency: "USD" }),
      account("acc-old", "Old", { status: "ARCHIVED" }),
      account("acc-fam", "Fam", { owner: "FAMILY", ownerId: "old" }),
    ],
    owners: [
      ...owners,
      new OwnerDTO({
        archived: true,
        id: "old",
        name: "Old",
        type: OwnerType.FAMILY,
      }),
    ],
  });
  createMutation.reset();
  updateMutation.reset();
  deleteMutation.reset();
  spies.params.mockReturnValue({ assetId: "asset-1" });
  seriesQuery.reset();
  plannedQuery.reset();
  spies.useQuery.mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("income-series-list")) {
      return seriesQuery.build();
    }

    return (
      props.cacheKey.includes("incomes") ? plannedQuery : detailQuery
    ).build();
  }) as never);
  spies.useOwnerScoped.mockImplementation((() =>
    accountsQuery.build()) as never);
  spies.useMutation.mockImplementation(((props: { cacheKey: string[] }) =>
    ({
      create: createMutation,
      delete: deleteMutation,
      update: updateMutation,
    })[props.cacheKey[0]]?.build()) as never);
});

function setup() {
  return renderHook(() => useOperationModalViewModel());
}

it("SHOULD offer the active accounts in the asset currency, brokerage first, none of an archived family", () => {
  const { result } = setup();

  expect(result.current.accountOptions.map((option) => option.value)).toEqual([
    "acc-bk",
    "acc-1",
    "acc-z",
  ]);
  expect(result.current.accountId).toBe("acc-bk");
  expect(result.current.accountOptions[0].label).toBe("Broker · BRL");
});

it("SHOULD take the first eligible account that shows up after the form started", () => {
  const data = accountsQuery.value.data;
  accountsQuery.withData({ accounts: [], owners: data!.owners });
  const { rerender, result } = setup();

  act(() => result.current.onQuantityChange("1"));
  expect(result.current.accountId).toBeUndefined();

  accountsQuery.withData(data!);
  rerender({});

  expect(result.current.accountId).toBe("acc-bk");
});

it("SHOULD start a buy dated today with the finance entry on", () => {
  const { result } = setup();

  expect(result.current.type).toBe("BUY");
  expect(result.current.generate).toBe(true);
  expect(result.current.titleKey).toBe("investment.form.operation.newTitle");
  expect(result.current.saveLabelKey).toBe("investment.form.operation.saveBuy");
});

it("SHOULD preview the new average price AND the totals of a buy", () => {
  const { result } = setup();

  act(() => result.current.onQuantityChange("100"));
  act(() => result.current.onUnitPriceChange("10,53"));

  expect(result.current.preview?.totals.total).toBe(105300);
  expect(result.current.preview?.averagePrice).not.toBeNull();
});

it("SHOULD flag a sell above what was held AND refuse to save it", () => {
  const { result } = setup();

  act(() => result.current.onTypeChange("SELL"));
  act(() => result.current.onQuantityChange("5000"));
  act(() => result.current.onUnitPriceChange("10"));
  act(() => result.current.onSave());

  expect(result.current.insufficient).toBe(true);
  expect(result.current.availableQuantity).toBeDefined();
  expect(result.current.saveLabelKey).toBe(
    "investment.form.operation.saveSell",
  );
  expect(createMutation.value.mutate).not.toHaveBeenCalled();
});

it("SHOULD validate AND then create the operation", () => {
  const { result } = setup();

  act(() => result.current.onSave());
  expect(result.current.quantityError).toBeDefined();
  expect(result.current.unitPriceError).toBeDefined();
  expect(createMutation.value.mutate).not.toHaveBeenCalled();

  act(() => result.current.onQuantityChange("100"));
  act(() => result.current.onUnitPriceChange("10,53"));
  act(() => result.current.onAddFee());
  act(() => result.current.onFeeAmountChange(result.current.fees[0].key, 490));
  act(() => result.current.onSave());

  expect(createMutation.value.mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      accountId: "acc-bk",
      assetId: "asset-1",
      fees: [{ amount: 490, description: undefined, kind: "BROKERAGE" }],
      generateTransaction: true,
      quantity: "100",
      type: "BUY",
      unitPrice: "10,53",
    }),
  );
});

it("SHOULD edit the fees, the date, the account AND the switch", () => {
  const { result } = setup();

  act(() => result.current.onAddFee());
  const key = result.current.fees[0].key;
  act(() => result.current.onFeeKindChange(key, "OTHER"));
  act(() => result.current.onFeeDescriptionChange(key, "Custody"));
  act(() => result.current.onDateChange(new Date(2026, 5, 1)));
  act(() => result.current.onAccountChange("acc-z"));
  act(() => result.current.onGenerateChange(false));

  expect(result.current.fees[0]).toMatchObject({
    description: "Custody",
    kind: InvestmentFeeKind.OTHER,
  });
  expect(result.current.accountId).toBe("acc-z");
  expect(result.current.generate).toBe(false);

  act(() => result.current.onSave());
  expect(result.current.feeErrors).toEqual({});
  act(() => result.current.onFeeRemove(key));
  expect(result.current.fees).toHaveLength(0);
});

it("SHOULD require the description of an Other fee", () => {
  const { result } = setup();

  act(() => result.current.onQuantityChange("1"));
  act(() => result.current.onUnitPriceChange("1"));
  act(() => result.current.onAddFee());
  act(() =>
    result.current.onFeeKindChange(result.current.fees[0].key, "OTHER"),
  );
  act(() => result.current.onSave());

  expect(Object.keys(result.current.feeErrors)).toHaveLength(1);
  expect(createMutation.value.mutate).not.toHaveBeenCalled();
});

it("SHOULD close and invalidate WHEN any write succeeds", () => {
  updateMutation.withStatus("success");

  setup();

  expect(invalidateInvestments).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD explain a negative position with the formatted date", () => {
  createMutation.withError(
    new InvestmentNegativePosition("2026-09-15") as never,
  );

  const { result } = setup();

  expect(result.current.failure).toEqual({
    key: "investment.errors.negativePosition",
    params: { date: "09/15/2026" },
  });
});

describe("editing", () => {
  beforeEach(() => {
    spies.params.mockReturnValue({ assetId: "asset-1", id: "op-1" });
  });

  it("SHOULD load the operation AND update with every field", () => {
    const { result } = setup();

    expect(result.current.isEditing).toBe(true);
    expect(result.current.quantity).toBe("500");
    expect(result.current.titleKey).toBe("investment.form.operation.editTitle");

    act(() => result.current.onQuantityChange("400"));
    act(() => result.current.onSave());

    expect(updateMutation.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        accountId: "acc-1",
        id: "op-1",
        quantity: "400",
      }),
    );
  });

  it("SHOULD exclude the edited operation from the preview history", () => {
    detailQuery.withData(
      makeDetail({
        operations: [
          makeOperation({ id: "op-1", quantity: "500" }),
          makeOperation({ date: "2026-01-10", id: "op-2", quantity: "700" }),
        ],
      }),
    );
    const { result } = setup();

    act(() => result.current.onTypeChange("SELL"));
    act(() => result.current.onQuantityChange("1000"));

    expect(result.current.preview?.availableQuantity).toBe("700");
    expect(result.current.insufficient).toBe(true);
  });

  it("SHOULD delete after the confirmation", () => {
    const { result } = setup();

    act(() => result.current.onDeleteOpen());
    expect(result.current.deleteOpen).toBe(true);
    act(() => result.current.onDeleteCancel());
    expect(result.current.deleteOpen).toBe(false);

    act(() => result.current.onDeleteOpen());
    act(() => result.current.onDeleteConfirm());
    expect(deleteMutation.value.mutate).toHaveBeenCalledWith("op-1");
  });

  it("SHOULD be read-only WHEN the linked account is not reachable", () => {
    detailQuery.withData(
      makeDetail({
        operations: [makeOperation({ accountId: "gone", id: "op-1" })],
      }),
    );

    const { result } = setup();

    expect(result.current.readOnly).toBe(true);
    expect(result.current.readOnlyKey).toBe(
      "investment.form.operation.readOnlyAccount",
    );
    act(() => result.current.onSave());
    expect(updateMutation.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD be read-only WHEN the asset is archived", () => {
    detailQuery.withData(
      makeDetail({ status: InvestmentAssetStatus.ARCHIVED }),
    );

    const { result } = setup();

    expect(result.current.readOnlyKey).toBe("investment.errors.archived");
  });

  it("SHOULD report an unknown operation", () => {
    spies.params.mockReturnValue({ assetId: "asset-1", id: "ghost" });

    expect(setup().result.current.isNotFound).toBe(true);
  });

  it("SHOULD ask before discarding a dirty form", () => {
    const { result } = setup();

    act(() => result.current.onClose());
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);

    act(() => result.current.onQuantityChange("1"));
    act(() => result.current.onClose());
    expect(result.current.discardOpen).toBe(true);
    act(() => result.current.onDiscardCancel());
    act(() => result.current.onDiscardConfirm());
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(2);
  });
});

it("SHOULD be loading before the asset and the accounts arrive", () => {
  detailQuery.reset();

  expect(setup().result.current.isLoading).toBe(true);
});

it("SHOULD report a missing asset", () => {
  detailQuery.reset().withError();

  expect(setup().result.current.isNotFound).toBe(true);
});

describe("the preview after an event (spec 108)", () => {
  it("SHOULD hold whole units after a reverse split of a B3 stock", () => {
    detailQuery.reset().withData(
      makeDetail({
        operations: [
          makeEventOperation({ date: "2026-03-10" }),
          makeOperation({
            date: "2026-01-10",
            id: "buy-1",
            quantity: "3155",
            total: 319100,
          }),
        ],
      }),
    );
    const { result } = setup();

    act(() => result.current.onTypeChange("SELL"));
    act(() => result.current.onQuantityChange("1"));
    act(() => result.current.onUnitPriceChange("10"));

    expect(result.current.availableQuantity).toBe("315");
  });
});

describe("the Evento segment (spec 108)", () => {
  it("SHOULD start in the trade form AND offer the event segment", () => {
    const { result } = setup();

    expect(result.current).toMatchObject({
      canPickEvent: true,
      eventMode: false,
      type: "BUY",
    });
  });

  it("SHOULD switch to the event form AND back without losing the trade type", () => {
    const { result } = setup();

    act(() => result.current.onTypeChange("EVENT"));
    expect(result.current).toMatchObject({ eventMode: true, type: "EVENT" });

    act(() => result.current.onTypeChange("SELL"));
    expect(result.current).toMatchObject({ eventMode: false, type: "SELL" });
  });

  it("SHOULD not offer events for fixed income", () => {
    detailQuery.reset().withData(
      makeDetail({
        ...makeAsset({ assetClass: InvestmentAssetClass.FIXED_INCOME }),
        operations: [],
      }),
    );

    expect(setup().result.current.canPickEvent).toBe(false);
  });

  it("SHOULD open straight into the event form for a suggestion", () => {
    spies.params.mockReturnValue({
      assetId: "asset-1",
      suggestionId: "esug-1",
    });

    expect(setup().result.current.eventMode).toBe(true);
  });

  it("SHOULD open an event being edited in the event form AND a buy in the trade form", () => {
    const event = makeEventOperation();
    detailQuery
      .reset()
      .withData(
        makeDetail({ operations: [event, makeOperation({ id: "buy-1" })] }),
      );

    spies.params.mockReturnValue({ assetId: "asset-1", id: "event-1" });
    const editingEvent = setup().result.current;

    expect(editingEvent).toMatchObject({ canPickEvent: true, eventMode: true });
    expect(editingEvent.operation?.id).toBe("event-1");

    spies.params.mockReturnValue({ assetId: "asset-1", id: "buy-1" });

    expect(setup().result.current).toMatchObject({
      canPickEvent: false,
      eventMode: false,
    });
  });
});

describe("a sale that ends the series (spec 115)", () => {
  const series = {
    amountPerUnit: "1.1",
    assetId: "asset-1",
    firstPaymentDate: "2025-01-15",
    frequency: { interval: 1, unit: "MONTH" },
    id: "series-1",
    lastGeneratedNumber: 23,
    type: "YIELD",
  };

  it("SHOULD warn with the planned occurrences that will go WHEN the sale leaves no units", () => {
    seriesQuery.withData([series]);
    plannedQuery.withData({
      items: [
        { paymentDate: "2099-12-15", seriesId: "series-1" },
        { paymentDate: "2099-01-15", seriesId: "series-1" },
        { paymentDate: "2099-01-15", seriesId: "other" },
      ],
      nextCursor: null,
    });

    const { result } = setup();

    act(() => result.current.onTypeChange("SELL"));
    act(() => result.current.onQuantityChange("200"));
    act(() => result.current.onUnitPriceChange("10"));
    expect(result.current.seriesWarnings).toEqual([
      { count: 2, type: "YIELD" },
    ]);
  });

  it("SHOULD not warn for a partial sale, a buy OR a series that is over", () => {
    seriesQuery.withData([
      series,
      { ...series, endedAt: "2026-09-15", id: "series-2" },
    ]);
    plannedQuery.withData({ items: [], nextCursor: null });

    const { result } = setup();

    act(() => result.current.onQuantityChange("1"));
    act(() => result.current.onUnitPriceChange("10"));
    expect(result.current.seriesWarnings).toEqual([]);

    act(() => result.current.onTypeChange("SELL"));
    expect(result.current.seriesWarnings).toEqual([]);
  });
});

describe("goal item (spec 168)", () => {
  const goal = {
    cameIn: 50000,
    color: null,
    icon: null,
    id: "goal-1",
    month: "2026-12",
    name: "Emergency",
    needed: 138500,
    sources: [
      { id: "asset-1", kind: "ASSET", name: "Bond" },
      { id: "acc-1", kind: "ACCOUNT", name: "Savings" },
    ],
  };

  beforeEach(() => {
    spies.params.mockReturnValue({
      assetId: "asset-1",
      goalAmount: "88500",
      goalContext: JSON.stringify(goal),
      goalDate: new Date(2026, 11, 5).toISOString(),
      goalDescription: "Save for Emergency",
      goalFromAccountId: "acc-1",
      inboxItemId: "item-1",
      ownerId: "user-1",
    });
  });

  it("SHOULD open on the origin account AND the date of the item with the goal panel", () => {
    const { result } = setup();

    expect(result.current.accountId).toBe("acc-1");
    expect(result.current.date.getDate()).toBe(5);
    expect(result.current.goalPanel).toMatchObject({
      amountCents: 0,
      itemAmount: 88500,
      selectedId: "asset-1",
    });
  });

  it("SHOULD price the typed quantity WHEN a chip is picked AND buy one unit WHEN there is none", () => {
    const { result } = setup();

    act(() => result.current.goalPanel?.onAmount?.(88500));
    expect(result.current.quantity).toBe("1");
    expect(result.current.unitPrice).toBe("885.00");
    expect(result.current.goalPanel?.amountCents).toBe(88500);

    act(() => result.current.onQuantityChange("10"));
    act(() => result.current.goalPanel?.onAmount?.(50000));
    expect(result.current.unitPrice).toBe("50.000000");
  });

  it("SHOULD create the operation with the inbox item AND refresh the inbox WHEN it succeeds", () => {
    const { result } = setup();

    act(() => result.current.onQuantityChange("1"));
    act(() => result.current.onUnitPriceChange("885"));
    act(() => result.current.onSave());

    expect(createMutation.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ inboxItemId: "item-1" }),
    );

    createMutation.withStatus("success");
    setup();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD switch to the transfer form keeping the amount AND to another investment", () => {
    const { result } = setup();

    act(() => result.current.onQuantityChange("1"));
    act(() => result.current.onUnitPriceChange("885"));
    act(() =>
      result.current.goalPanel?.onSelect({ id: "acc-1", kind: "ACCOUNT" }),
    );

    expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
      "add_new_transaction",
      expect.objectContaining({
        goalAmount: "88500",
        goalToAccountId: "acc-1",
        inboxItemId: "item-1",
      }),
    );

    act(() =>
      result.current.goalPanel?.onSelect({ id: "asset-2", kind: "ASSET" }),
    );

    expect(modalNavigation.replaceModal).toHaveBeenLastCalledWith(
      "investment_operation",
      expect.objectContaining({ assetId: "asset-2" }),
    );
  });

  it("SHOULD have no goal panel WHEN editing an operation", () => {
    spies.params.mockReturnValue({
      assetId: "asset-1",
      goalContext: JSON.stringify(goal),
      id: "op-1",
      inboxItemId: "item-1",
    });

    expect(setup().result.current.goalPanel).toBeUndefined();
  });
});

describe("calculated fixed income BUY (fix 18)", () => {
  it("SHOULD limit the date of a calculated BUY to the maturity WHEN it passed", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 10, 4, 12));
    detailQuery.reset().withData(
      makeFixedIncomeDetail({
        fixedIncome: makeFixedIncome({ maturityDate: "2026-02-15" }),
      }),
    );
    spies.params.mockReturnValue({ assetId: "asset-fi", id: "lot-1" });

    const { result } = setup();

    expect(result.current.maxDate).toEqual(new Date(2026, 1, 15));
    jest.useRealTimers();
  });

  it("SHOULD keep today as the limit of any other operation", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 10, 4, 12));
    spies.params.mockReturnValue({ assetId: "asset-1", id: "op-1" });

    const { result } = setup();

    expect(result.current.maxDate.toDateString()).toBe(
      new Date(2026, 10, 4).toDateString(),
    );
    jest.useRealTimers();
  });
});
