import { routineKeys } from "./routineKeys";

// Spec 076: every finance query key is built here, under one root, so a write can invalidate or patch exactly the
// queries it moves. A key is a path: the resource, a shape (`list` is the composed shape a screen caches, `raw` is the
// use-case output the forms cache, spec 015), then whatever narrows it (a month, owner ids...).
type Key = string[];
type Scope = "home" | "screen";

const ROOT = "finance";

// Keyed by month first, so one prefix selects the month for every screen and scope that caches it.
function monthly(name: string) {
  return {
    all: (): Key => [ROOT, name],
    monthPrefix: (month: string): Key => [ROOT, name, month],
    ofMonth: (month: string, scope: Scope, ...rest: string[]): Key => [
      ROOT,
      name,
      month,
      scope,
      ...rest,
    ],
  };
}

function resource(name: string) {
  return {
    all: (): Key => [ROOT, name],
    list: (...rest: string[]): Key => [ROOT, name, "list", ...rest],
    raw: (...rest: string[]): Key => [ROOT, name, "raw", ...rest],
  };
}

const accounts = resource("accounts");
const categories = resource("categories");
const creditCards = resource("creditCards");
const creditCardsOverview = resource("creditCardsOverview");
const inbox = {
  ...resource("inbox"),
  // Spec 165: the badge count of the Home and the menu, under the same root as the list.
  count: (...rest: string[]): Key => [ROOT, "inbox", "count", ...rest],
  // Spec 172: the computed items of the next months; the language is part of the key (descriptions are generated).
  upcoming: (...rest: string[]): Key => [ROOT, "inbox", "upcoming", ...rest],
};
const financings = resource("financings");
const goals = resource("goals");
const installmentPlans = resource("installmentPlans");
const invoice = resource("invoice");
const invoices = resource("invoices");
const projections = resource("projections");
const recurrences = resource("recurrences");
const splits = resource("splits");
const tags = resource("tags");
const transactions = resource("transactions");
const transactionsFiltered = resource("transactionsFiltered");
const transfers = resource("transfers");
const upcoming = resource("upcoming");
const dailyBalances = monthly("dailyBalances");
const summary = monthly("summary");

const financeKeys = {
  accounts,
  all: (): Key => [ROOT],
  categories,
  creditCards,
  creditCardsOverview,
  dailyBalances,
  // Spec 187: the lists that draw the routine chip and the month rows (a routine write refreshes only these).
  financeListKeys: (): Key[] =>
    [transactions, transactionsFiltered].map((entry) => entry.all()),
  financings,
  goals,
  inbox,
  installmentPlans,
  // What a finance write marks stale when it cannot say more (account, category, tag, card writes, payments).
  invalidationRoots: (): Key[] =>
    [
      transactions,
      transactionsFiltered,
      invoices,
      invoice,
      projections,
      summary,
      dailyBalances,
      accounts,
      creditCards,
      creditCardsOverview,
      financings,
      goals,
      inbox,
      installmentPlans,
      recurrences,
      categories,
      tags,
    ]
      .map((entry) => entry.all())
      // Spec 187: a deleted or edited finance row moves the totals of the routine it is linked to.
      .concat([routineKeys.expensesAll()]),
  invoice,
  invoices,
  projections,
  recurrences,
  splits,
  summary,
  tags,
  transactions,
  transactionsFiltered,
  transfers,
  upcoming,
};

export type { Scope };
export { financeKeys };
