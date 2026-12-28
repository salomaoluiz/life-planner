import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";

import { act, renderHook } from "@tests";
import queryName from "@tests/queryName";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { GenericError, InboxItemNotOpen } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import { openInboxRecordModal } from "@screens/Financial/Transactions/pending/openTransactionModal";

import useInboxViewModel, {
  fetchInbox,
  fetchInboxAccounts,
  fetchInboxCards,
} from "./useInboxViewModel";

const mockOpenModal = jest.fn();

jest.mock("@react-navigation/native", () => ({ useIsFocused: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
  useQuery: jest.fn(),
}));
jest.mock("@screens/Financial/hooks/invalidateInbox");
jest.mock("@screens/Financial/hooks/useUpcomingInbox", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    languageTag: "en-US",
    query: { data: undefined, error: null, refetch: jest.fn() },
  })),
}));
jest.mock("@screens/Navigation/hooks/useModalNavigation", () => ({
  __esModule: true,
  default: () => ({ openModal: mockOpenModal }),
}));
jest.mock(
  "@screens/Financial/Transactions/pending/openTransactionModal",
  () => ({ openInboxRecordModal: jest.fn() }),
);
jest.mock("@application/useCases", () => ({
  useCases: {
    discardFinancialInboxItemUseCase: {
      execute: jest.fn(),
      uniqueName: "discardInbox",
    },
    getFinancialAccountsUseCase: { execute: jest.fn(), uniqueName: "accounts" },
    getFinancialCreditCardsUseCase: {
      execute: jest.fn(),
      uniqueName: "cards",
    },
    getFinancialInboxItemsUseCase: { execute: jest.fn(), uniqueName: "inbox" },
    getOwnersUseCase: { execute: jest.fn(), uniqueName: "owners" },
    restoreFinancialInboxItemUseCase: {
      execute: jest.fn(),
      uniqueName: "restoreInbox",
    },
  },
}));

const person = new OwnerDTO({
  id: "user-id",
  name: "Test User",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Silva",
  type: OwnerType.FAMILY,
});
const archivedFamily = new OwnerDTO({
  archived: true,
  id: "family-old",
  name: "Old Family",
  type: OwnerType.FAMILY,
});
const owners = [person, family, archivedFamily];
const ownerIds = ["user-id", "family-1", "family-old"];
const ownersKey = ownerIds.join(",");

const accounts = [
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "account-1",
    name: "Checking",
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
  }),
];
const cards = [
  new CreditCardDTO({
    brand: "VISA",
    closingDay: 10,
    color: "#112233",
    dueDay: 20,
    id: "card-1",
    limit: 100000,
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
    title: "Card Blue",
  }),
];

function inboxItem(
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: null,
    amount: 2340,
    categoryId: null,
    createdAt: "2026-12-16T15:00:00Z",
    creditCardId: "card-1",
    currency: "BRL",
    date: new Date(2026, 11, 16, 12).toISOString(),
    description: "Padaria",
    id: "item-1",
    kind: "EXPENSE",
    missingFxCount: 0,
    month: null,
    owner: "USER",
    ownerId: "user-id",
    source: "API",
    sourceText: "Cartão Azul",
    tokenName: "iPhone Carteira",
    ...overrides,
  });
}

const expenseItem = inboxItem();
const incomeItem = inboxItem({
  accountId: "account-1",
  amount: 20000,
  creditCardId: null,
  date: new Date(2026, 11, 15, 12).toISOString(),
  description: "Reembolso",
  id: "item-2",
  kind: "INCOME",
  owner: "FAMILY",
  ownerId: "family-1",
  sourceText: null,
  tokenName: null,
});
const reinvestmentItem = inboxItem({
  amount: 30000,
  creditCardId: null,
  date: new Date(2026, 11, 31, 12).toISOString(),
  description: "Reinvestment Dec 2026",
  id: "item-3",
  missingFxCount: 2,
  source: "REINVESTMENT",
  sourceText: null,
  tokenName: null,
});
const archivedItem = inboxItem({
  id: "item-old",
  owner: "FAMILY",
  ownerId: "family-old",
});

const inbox = new InboxListDTO({
  count: 3,
  items: [expenseItem, incomeItem, reinvestmentItem],
});
const archivedInbox = new InboxListDTO({ count: 1, items: [archivedItem] });
const emptyInbox = new InboxListDTO({ count: 0, items: [] });

const queries = {
  accounts: new UseQueryFixture<AccountDTO[]>(),
  cards: new UseQueryFixture<CreditCardDTO[]>(),
  inbox: new UseQueryFixture<InboxListDTO>(),
  owners: new UseQueryFixture<OwnerDTO[]>(),
};

type QueryName = keyof typeof queries;

const spies = {
  discardInbox: jest.mocked(useCases.discardFinancialInboxItemUseCase.execute),
  getAccounts: jest.mocked(useCases.getFinancialAccountsUseCase.execute),
  getCards: jest.mocked(useCases.getFinancialCreditCardsUseCase.execute),
  getInbox: jest.mocked(useCases.getFinancialInboxItemsUseCase.execute),
  invalidateInbox: jest.mocked(invalidateInbox),
  isFocused: jest.mocked(useIsFocused),
  openRecordModal: jest.mocked(openInboxRecordModal),
  push: jest.mocked(router.push),
  refetchStale: jest.mocked(refetchStaleFetcherData),
  restoreInbox: jest.mocked(useCases.restoreFinancialInboxItemUseCase.execute),
  useQuery: jest.mocked(useQuery),
};

beforeEach(() => {
  jest.clearAllMocks();
  Object.values(queries).forEach((query) => query.reset());
  spies.isFocused.mockReturnValue(false);
  spies.useQuery.mockImplementation(((options: { cacheKey: string[] }) =>
    queries[queryName(options.cacheKey) as QueryName].build()) as never);
});

const loaded = { accounts, cards, inbox, owners };

function optionsOf(name: QueryName) {
  const calls = spies.useQuery.mock.calls.filter(
    ([options]) => queryName(options.cacheKey) === name,
  );

  return calls[calls.length - 1][0];
}

function setup(data: Partial<Record<QueryName, unknown>> = {}) {
  (Object.keys(data) as QueryName[]).forEach((name) => {
    (queries[name] as UseQueryFixture<unknown>).withData(data[name]);
  });

  return renderHook(() => useInboxViewModel());
}

describe("fetch helpers", () => {
  it("SHOULD fetch the inbox list AND the account/card names of the owners through their use cases", async () => {
    spies.getInbox.mockResolvedValueOnce(inbox);
    spies.getAccounts.mockResolvedValueOnce(accounts);
    spies.getCards.mockResolvedValueOnce(cards);

    expect(await fetchInbox(["user-id"])).toBe(inbox);
    expect(await fetchInboxAccounts(["user-id"])).toBe(accounts);
    expect(await fetchInboxCards(["user-id"])).toBe(cards);
    expect(spies.getInbox).toHaveBeenCalledWith({ ownerIds: ["user-id"] });
    expect(spies.getAccounts).toHaveBeenCalledWith(["user-id"]);
    expect(spies.getCards).toHaveBeenCalledWith(["user-id"]);
  });
});

describe("queries", () => {
  it("SHOULD wait for the owners BEFORE querying the inbox, the accounts and the cards", () => {
    setup();

    expect(optionsOf("owners").cacheKey).toEqual(["owners"]);
    expect(optionsOf("inbox").enabled).toBe(false);
    expect(optionsOf("accounts").enabled).toBe(false);
    expect(optionsOf("cards").enabled).toBe(false);
  });

  it("SHOULD key the queries by the readable owner ids once the owners load", async () => {
    setup(loaded);

    expect(optionsOf("inbox").enabled).toBe(true);
    expect(optionsOf("inbox").cacheKey).toEqual(
      financeKeys.inbox.list(ownersKey),
    );
    expect(optionsOf("accounts").cacheKey).toEqual(
      financeKeys.accounts.raw(ownersKey),
    );
    expect(optionsOf("cards").cacheKey).toEqual(
      financeKeys.creditCards.raw(ownersKey),
    );

    await optionsOf("inbox").fetch();
    await optionsOf("accounts").fetch();
    await optionsOf("cards").fetch();

    expect(spies.getInbox).toHaveBeenCalledWith({ ownerIds });
    expect(spies.getAccounts).toHaveBeenCalledWith(ownerIds);
    expect(spies.getCards).toHaveBeenCalledWith(ownerIds);
  });

  it("SHOULD map the list to the screen model with groups, totals AND read-only state", () => {
    const result = setup({
      ...loaded,
      inbox: new InboxListDTO({
        count: 3,
        items: [reinvestmentItem, expenseItem, incomeItem],
      }),
    }).result.current;

    expect(result.count).toBe(3);
    expect(result.cards.map((card) => card.key)).toEqual([
      "REINVESTMENT:user-id",
    ]);
    expect(result.groups.map((group) => group.key)).toEqual([
      "date-2026-12-15",
      "date-2026-12-16",
    ]);
    expect(result.outTotal).toBe(32340);
    expect(result.inTotal).toBe(20000);
    expect(result.isEmpty).toBe(false);
    expect(result.readOnly).toBe(false);
    expect(result.isLoading).toBe(false);
    expect(result.isError).toBe(false);
  });

  it("SHOULD flag the empty state WHEN there are no open items", () => {
    const { result } = setup({ ...loaded, inbox: emptyInbox });

    expect(result.current.isEmpty).toBe(true);
    expect(result.current.groups).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.outTotal).toBe(0);
    expect(result.current.inTotal).toBe(0);
  });

  it("SHOULD be loading while there is no data AND no error", () => {
    const { result } = setup();

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isError).toBe(false);
    expect(result.current.groups).toEqual([]);
    expect(result.current.currency).toBe("BRL");
  });

  it("SHOULD flag an error WHEN the inbox fails without data AND retry it", async () => {
    queries.inbox.withError();
    const { result } = setup({ owners });

    expect(result.current.isError).toBe(true);
    expect(result.current.isLoading).toBe(false);

    await act(async () => {
      await result.current.onRetry();
    });

    expect(queries.inbox.value.refetch).toHaveBeenCalledTimes(1);
    expect(queries.owners.value.refetch).not.toHaveBeenCalled();
  });

  it("SHOULD flag an error AND retry the owners WHEN the owners fail", async () => {
    queries.owners.withError();
    const { result } = setup();

    expect(result.current.isError).toBe(true);

    await act(async () => {
      await result.current.onRetry();
    });

    expect(queries.owners.value.refetch).toHaveBeenCalledTimes(1);
    expect(queries.inbox.value.refetch).not.toHaveBeenCalled();
  });

  it("SHOULD keep showing the data WHEN a background refetch fails", () => {
    queries.inbox.withData(inbox).withError(new GenericError());
    const { result } = setup({ accounts, cards, owners });

    expect(result.current.isError).toBe(false);
    expect(result.current.groups).toHaveLength(2);
    expect(result.current.cards).toHaveLength(1);
  });

  it("SHOULD mark the screen read-only WHEN the items belong to an archived family", () => {
    const { result } = setup({ ...loaded, inbox: archivedInbox });

    expect(result.current.readOnly).toBe(true);
    expect(result.current.groups[0].rows[0].readOnly).toBe(true);
  });
});

describe("focus, refresh AND navigation", () => {
  it("SHOULD refetch only the stale queries WHEN focused", () => {
    spies.isFocused.mockReturnValue(true);
    setup();

    expect(spies.refetchStale).toHaveBeenCalledWith([
      ["owners"],
      financeKeys.inbox.all(),
      financeKeys.accounts.all(),
      financeKeys.creditCards.all(),
    ]);
  });

  it("SHOULD not refetch WHEN not focused", () => {
    setup();

    expect(spies.refetchStale).not.toHaveBeenCalled();
  });

  it("SHOULD refetch every query on pull to refresh AND toggle isRefreshing", async () => {
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onRefresh();
    });

    expect(queries.owners.value.refetch).toHaveBeenCalledTimes(1);
    expect(queries.inbox.value.refetch).toHaveBeenCalledTimes(1);
    expect(queries.accounts.value.refetch).toHaveBeenCalledTimes(1);
    expect(queries.cards.value.refetch).toHaveBeenCalledTimes(1);
    expect(result.current.isRefreshing).toBe(false);
  });

  it("SHOULD push the Integrations route from the empty state AND the iPhone card", () => {
    const { result } = setup(loaded);

    result.current.onIntegrationsPress();

    expect(spies.push).toHaveBeenCalledWith("/integrations");
  });
});

describe("record", () => {
  it("SHOULD open the prefilled transaction modal over the inbox screen", () => {
    const { result } = setup(loaded);

    result.current.onRecord(expenseItem);

    expect(spies.openRecordModal).toHaveBeenCalledWith(
      expenseItem,
      "/financial/inbox",
    );
  });

  it("SHOULD refuse to open an item of an archived family", () => {
    const { result } = setup({ ...loaded, inbox: archivedInbox });

    result.current.onRecord(archivedItem);

    expect(spies.openRecordModal).not.toHaveBeenCalled();
  });
});

describe("discard and undo", () => {
  it("SHOULD discard, invalidate AND show the 5 s undo toast, then restore on Undo", async () => {
    spies.discardInbox.mockResolvedValueOnce(expenseItem);
    spies.restoreInbox.mockResolvedValueOnce(expenseItem);
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onDiscard(expenseItem);
    });

    expect(spies.discardInbox).toHaveBeenCalledWith({ id: "item-1" });
    expect(spies.invalidateInbox).toHaveBeenCalledTimes(1);
    expect(result.current.toast).toMatchObject({
      durationMs: 5000,
      itemId: "item-1",
      messageKey: "financial.inbox.discarded",
      undoable: true,
    });

    await act(async () => {
      await result.current.onUndo();
    });

    expect(spies.restoreInbox).toHaveBeenCalledWith({ id: "item-1" });
    expect(spies.invalidateInbox).toHaveBeenCalledTimes(2);
    expect(result.current.toast).toMatchObject({
      durationMs: 3000,
      messageKey: "financial.inbox.restored",
    });

    act(() => result.current.onToastHide());
    expect(result.current.toast).toBeUndefined();
  });

  it("SHOULD ignore Undo WHEN there is no discarded item", async () => {
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onUndo();
    });

    expect(spies.restoreInbox).not.toHaveBeenCalled();
  });

  it("SHOULD show the not-open message AND refresh WHEN discard answers 409", async () => {
    spies.discardInbox.mockRejectedValueOnce(new InboxItemNotOpen());
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onDiscard(expenseItem);
    });

    expect(spies.invalidateInbox).toHaveBeenCalledTimes(1);
    expect(result.current.toast).toMatchObject({
      durationMs: 3000,
      messageKey: "financial.inbox.notOpen",
    });
  });

  it("SHOULD show the error WHEN discard fails for another reason", async () => {
    spies.discardInbox.mockRejectedValueOnce(new Error("boom"));
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onDiscard(expenseItem);
    });

    expect(spies.invalidateInbox).not.toHaveBeenCalled();
    expect(result.current.toast).toMatchObject({
      durationMs: 3000,
      messageKey: "common.errors.generic",
    });
  });

  it("SHOULD refresh AND show the error WHEN Undo fails (already restored elsewhere)", async () => {
    spies.discardInbox.mockResolvedValueOnce(expenseItem);
    spies.restoreInbox.mockRejectedValueOnce(new Error("409"));
    const { result } = setup(loaded);

    await act(async () => {
      await result.current.onDiscard(expenseItem);
    });
    await act(async () => {
      await result.current.onUndo();
    });

    expect(spies.invalidateInbox).toHaveBeenCalledTimes(2);
    expect(result.current.toast).toMatchObject({
      durationMs: 3000,
      messageKey: "common.errors.generic",
    });
  });

  it("SHOULD refuse to discard an item of an archived family", async () => {
    const { result } = setup({ ...loaded, inbox: archivedInbox });

    await act(async () => {
      await result.current.onDiscard(archivedItem);
    });

    expect(spies.discardInbox).not.toHaveBeenCalled();
  });
});
