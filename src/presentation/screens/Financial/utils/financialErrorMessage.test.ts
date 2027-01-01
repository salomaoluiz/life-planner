import {
  AccountArchived,
  AccountHasTransactions,
  ActionRefused,
  ApiTokenLimit,
  ApiTokenOwnerArchived,
  CategoryHasTransactions,
  CreditCardHasTransactions,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
  GenericError,
  GoalRefused,
  InboxItemNotOpen,
  InvoiceHasProjected,
  ReinvestmentInvalidAccount,
  ReinvestmentInvalidCategory,
  SeriesManagedByRoutine,
  TransactionNotProjected,
  TransferAccountArchived,
  TransferAmountInRequired,
  TransferAmountMismatch,
  TransferDateInBeforeOut,
  TransferRowUseTransfer,
  TransferSameAccount,
} from "@domain/entities/errors";

import { getFinancialErrorMessageKey } from "./financialErrorMessage";

it("SHOULD return undefined WHEN there is no error", () => {
  expect(getFinancialErrorMessageKey(null)).toBeUndefined();
  expect(getFinancialErrorMessageKey(undefined)).toBeUndefined();
});

it("SHOULD map each 006 business error to its copy key", () => {
  expect(getFinancialErrorMessageKey(new AccountHasTransactions())).toBe(
    "financial.accounts.errors.hasTransactions",
  );
  expect(getFinancialErrorMessageKey(new CategoryHasTransactions())).toBe(
    "financial.categories.errors.hasTransactions",
  );
  expect(getFinancialErrorMessageKey(new CreditCardHasTransactions())).toBe(
    "financial.cards.delete.hasTransactions",
  );
  expect(getFinancialErrorMessageKey(new FinancialNotFound())).toBe(
    "financial.errors.notFound",
  );
  expect(getFinancialErrorMessageKey(new FinancialOwnerNotAllowed())).toBe(
    "financial.errors.ownerNotAllowed",
  );
});

it("SHOULD fall back to the generic message for any other error", () => {
  expect(getFinancialErrorMessageKey(new GenericError())).toBe(
    "common.errors.generic",
  );
  expect(getFinancialErrorMessageKey(new Error("boom"))).toBe(
    "common.errors.generic",
  );
});

it("SHOULD map AccountArchived to its copy", () => {
  expect(getFinancialErrorMessageKey(new AccountArchived())).toBe(
    "financial.errors.accountArchived",
  );
});

it("SHOULD map the spec 096 errors: a stale confirm has its copy, the projected list is shown by its own UI", () => {
  expect(getFinancialErrorMessageKey(new TransactionNotProjected())).toBe(
    "financial.errors.notProjected",
  );
  expect(
    getFinancialErrorMessageKey(new InvoiceHasProjected([])),
  ).toBeUndefined();
});

it.each([
  [new InboxItemNotOpen(), "financial.inbox.notOpen"],
  [new ApiTokenLimit(), "configurations.integrations.errors.tokenLimit"],
  [
    new ApiTokenOwnerArchived(),
    "configurations.integrations.errors.ownerArchived",
  ],
  [
    new ReinvestmentInvalidCategory(),
    "investment.settings.reinvestment.errors.invalidCategory",
  ],
  [
    new ReinvestmentInvalidAccount(),
    "investment.settings.reinvestment.errors.invalidAccount",
  ],
])("SHOULD map the spec 165 error %# to its copy key", (error, key) => {
  expect(getFinancialErrorMessageKey(error)).toBe(key);
});

it.each([
  [new TransferSameAccount(), "financial.errors.transferSameAccount"],
  [new TransferAccountArchived(), "financial.errors.transferAccountArchived"],
  [new TransferAmountMismatch(), "financial.errors.transferAmountMismatch"],
  [new TransferAmountInRequired(), "financial.errors.transferAmountInRequired"],
  [new TransferDateInBeforeOut(), "financial.errors.transferDateInBeforeOut"],
  [new TransferRowUseTransfer(), "financial.errors.transferRowUseTransfer"],
])("SHOULD map the spec 098 error %#  to its copy key", (error, key) => {
  expect(getFinancialErrorMessageKey(error)).toBe(key);
});

it.each([
  ["GOAL_DEADLINE_INVALID", "financial.goals.errors.deadline"],
  ["GOAL_NAME_TAKEN", "financial.goals.errors.nameTaken"],
  ["GOAL_ORIGIN_INVALID", "financial.goals.errors.origin"],
  ["GOAL_ORIGIN_IS_SOURCE", "financial.goals.errors.originIsSource"],
  ["GOAL_SOURCE_INVALID", "financial.goals.errors.source"],
  ["GOAL_SOURCES_REQUIRED", "financial.goals.errors.sourcesRequired"],
  ["UNKNOWN", "common.errors.generic"],
] as const)(
  "SHOULD map the spec 168 refusal %s to its copy key",
  (reason, key) => {
    expect(getFinancialErrorMessageKey(new GoalRefused(reason))).toBe(key);
  },
);

it("SHOULD map ActionRefused to the neutral refused copy (fix 18)", () => {
  expect(getFinancialErrorMessageKey(new ActionRefused("x", "NEW"))).toBe(
    "common.errors.actionRefused",
  );
});

it("SHOULD tell a series-wide write on a series a routine drives stays in the task (spec 188)", () => {
  expect(
    getFinancialErrorMessageKey(new SeriesManagedByRoutine("r-1", "t-1")),
  ).toBe("financial.transactions.scopeManagedHint");
});
