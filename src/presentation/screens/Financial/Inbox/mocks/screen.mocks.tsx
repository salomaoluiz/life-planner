import { render } from "@tests";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import FinancialInbox from "../";
import { InboxVM, useInboxViewModel } from "../hooks";
import InboxUIModel from "../models/InboxUIModel";

jest.mock("../hooks");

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

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
  new OwnerDTO({
    archived: true,
    id: "family-old",
    name: "Old Family",
    type: OwnerType.FAMILY,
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
    creditCardId: null,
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

const expenseItem = inboxItem({ creditCardId: "card-1" });
const incomeItem = inboxItem({
  accountId: "account-1",
  amount: 20000,
  date: new Date(2026, 11, 15, 12).toISOString(),
  description: "Reembolso",
  id: "item-2",
  kind: "INCOME",
  sourceText: null,
  tokenName: null,
});
const reinvestmentItem = inboxItem({
  accountId: "account-1",
  amount: 30000,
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
const missingFxItem = inboxItem({
  description: "Reinvestment Nov 2026",
  id: "item-missing",
  missingFxCount: 1,
  source: "REINVESTMENT",
  sourceText: null,
  tokenName: null,
});

const defaultItems = [expenseItem, incomeItem, reinvestmentItem];

const handlers = {
  onDiscard: jest.fn(),
  onIntegrationsPress: jest.fn(),
  onOpenUpcoming: jest.fn(),
  onRecord: jest.fn(),
  onRefresh: jest.fn(),
  onRetry: jest.fn(),
  onToastHide: jest.fn(),
  onUndo: jest.fn(),
};

function modelFor(items: InboxItemDTO[], modelOwners = owners) {
  return new InboxUIModel(new InboxListDTO({ count: items.length, items }), {
    accounts,
    cards,
    languageTag: "en-US",
    owners: modelOwners,
  });
}

function setup(overrides: Partial<InboxVM> = {}) {
  jest.mocked(useInboxViewModel).mockReturnValue(viewModel(overrides));

  return render(<FinancialInbox />);
}

function viewModel(overrides: Partial<InboxVM> = {}): InboxVM {
  const model = modelFor(defaultItems);

  return {
    cards: model.cards,
    count: model.count,
    currency: model.currency,
    groups: model.groups,
    inTotal: model.inTotal,
    isEmpty: false,
    isError: false,
    isLoading: false,
    isRefreshing: false,
    onDiscard: handlers.onDiscard,
    onIntegrationsPress: handlers.onIntegrationsPress,
    onOpenUpcoming: handlers.onOpenUpcoming,
    onRecord: handlers.onRecord,
    onRefresh: handlers.onRefresh,
    onRetry: handlers.onRetry,
    onToastHide: handlers.onToastHide,
    onUndo: handlers.onUndo,
    outTotal: model.outTotal,
    readOnly: false,
    toast: undefined,
    upcoming: undefined,
    upcomingLoading: false,
    ...overrides,
  };
}

function vmFor(items: InboxItemDTO[], modelOwners = owners) {
  const model = modelFor(items, modelOwners);

  return {
    cards: model.cards,
    count: model.count,
    currency: model.currency,
    groups: model.groups,
    inTotal: model.inTotal,
    isEmpty: model.isEmpty,
    outTotal: model.outTotal,
    readOnly: model.readOnly,
  };
}

export {
  archivedItem,
  expenseItem,
  handlers,
  incomeItem,
  missingFxItem,
  reinvestmentItem,
  setup,
  vmFor,
};
