import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import {
  ReinvestmentInvalidAccount,
  ReinvestmentInvalidCategory,
} from "@domain/entities/errors";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  accountsFor,
  canCreateReinvestmentCategory,
  categoryNodesFor,
  defaultCategoryName,
  dropDraft,
  ownerKindKey,
  reinvestmentErrorMessageKey,
  sortedReinvestmentOwners,
} from "./reinvestmentModel";

function account(overrides: Partial<AccountDTO> = {}) {
  return new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "acc-1",
    name: "Checking",
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
    ...overrides,
  });
}

function category(overrides: Partial<CategoryDTO> = {}) {
  return new CategoryDTO({
    icon: "cart-outline",
    id: "cat-1",
    name: "Groceries",
    owner: "USER",
    ownerId: "user-id",
    type: CategoryType.EXPENSE,
    ...overrides,
  });
}

it("SHOULD name the default category in the language of the app", () => {
  expect(defaultCategoryName("en-US")).toBe("Reinvestment");
  expect(defaultCategoryName("pt-BR")).toBe("Reinvestimento");
});

it("SHOULD map the owner kind labels", () => {
  expect(ownerKindKey(OwnerType.USER)).toBe(
    "investment.settings.reinvestment.kind.personal",
  );
  expect(ownerKindKey(OwnerType.FAMILY)).toBe(
    "investment.settings.reinvestment.kind.family",
  );
});

it("SHOULD offer the create action only WHEN the owner has no active expense category with that name", () => {
  const categories = [
    category({ name: "Reinvestment" }),
    category({
      id: "cat-archived",
      name: "Reinvestment old",
      status: "ARCHIVED",
    }),
    category({
      id: "cat-income",
      name: "Reinvestment",
      type: CategoryType.INCOME,
    }),
  ];

  expect(
    canCreateReinvestmentCategory(categories, "user-id", "Reinvestment"),
  ).toBe(false);
  expect(
    canCreateReinvestmentCategory(categories, "user-id", "Reinvestimento"),
  ).toBe(true);
  expect(
    canCreateReinvestmentCategory(categories, "other-owner", "Reinvestment"),
  ).toBe(true);
});

it("SHOULD list the active expense categories of the owner AND a selected archived one", () => {
  const categories = [
    category({ name: "Groceries" }),
    category({ id: "cat-archived", name: "Old", status: "ARCHIVED" }),
    category({ id: "cat-income", name: "Salary", type: CategoryType.INCOME }),
    category({ id: "cat-family", name: "Food", ownerId: "family-1" }),
  ];

  expect(
    categoryNodesFor(categories, "user-id", "cat-archived").map(
      (node) => node.id,
    ),
  ).toEqual(["cat-1", "cat-archived"]);
  expect(categoryNodesFor(categories, "user-id", "cat-1")).toHaveLength(1);
});

it("SHOULD list the active accounts of the owner sorted, keeping a selected archived one", () => {
  const accounts = [
    account({ id: "acc-2", name: "Savings" }),
    account({ id: "acc-1", name: "Checking" }),
    account({ id: "acc-archived", name: "Old", status: "ARCHIVED" }),
    account({ id: "acc-family", name: "Family", ownerId: "family-1" }),
  ];

  expect(accountsFor(accounts, "user-id")).toEqual([
    { id: "acc-1", name: "Checking" },
    { id: "acc-2", name: "Savings" },
  ]);
  expect(accountsFor(accounts, "user-id", "acc-archived")).toEqual([
    { id: "acc-1", name: "Checking" },
    { id: "acc-2", name: "Savings" },
    { id: "acc-archived", name: "Old" },
  ]);
});

it("SHOULD map the reinvestment errors to their copy AND fall back to the generic message", () => {
  expect(reinvestmentErrorMessageKey(new ReinvestmentInvalidCategory())).toBe(
    "investment.settings.reinvestment.errors.invalidCategory",
  );
  expect(reinvestmentErrorMessageKey(new ReinvestmentInvalidAccount())).toBe(
    "investment.settings.reinvestment.errors.invalidAccount",
  );
  expect(reinvestmentErrorMessageKey(new Error("boom"))).toBe(
    "investment.settings.reinvestment.errors.generic",
  );
});

it("SHOULD order Personal, the active families by name and then the archived ones", () => {
  const personal = new OwnerDTO({
    id: "user-id",
    name: "Test User",
    type: OwnerType.USER,
  });
  const beta = new OwnerDTO({
    id: "family-b",
    name: "Beta",
    type: OwnerType.FAMILY,
  });
  const alpha = new OwnerDTO({
    id: "family-a",
    name: "Alpha",
    type: OwnerType.FAMILY,
  });
  const old = new OwnerDTO({
    archived: true,
    id: "family-old",
    name: "Old",
    type: OwnerType.FAMILY,
  });

  expect(
    sortedReinvestmentOwners([old, beta, personal, alpha]).map(
      (owner) => owner.id,
    ),
  ).toEqual(["user-id", "family-a", "family-b", "family-old"]);
});

it("SHOULD drop one owner draft and keep the same map WHEN there is none", () => {
  const drafts = { "user-id": { enabled: true } };
  const next = dropDraft(drafts, "user-id");

  expect(next).toEqual({});
  expect(dropDraft(drafts, "missing")).toBe(drafts);
});
