import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

import {
  buildGoalTarget,
  goalChips,
  goalEffect,
  goalRecordTarget,
  parseGoalContext,
} from "./goalRecord";

const goal = {
  cameIn: 50000,
  color: null,
  icon: null,
  id: "goal-1",
  month: "2026-12",
  name: "Emergency",
  needed: 138500,
  sources: [
    { id: "account-2", kind: "ACCOUNT" as const, name: "Savings" },
    { id: "asset-1", kind: "ASSET" as const, name: "Bond" },
  ],
};

function item(
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: "account-1",
    amount: 88500,
    categoryId: null,
    createdAt: "2026-12-01T03:00:00Z",
    creditCardId: null,
    currency: "BRL",
    date: "2026-12-05T03:00:00.000Z",
    description: "Save for Emergency",
    goal,
    goalId: "goal-1",
    id: "item-1",
    kind: "TRANSFER",
    missingFxCount: 0,
    month: "2026-12",
    owner: "USER",
    ownerId: "owner-1",
    source: "GOAL",
    sourceText: null,
    toAccountId: "account-2",
    tokenName: null,
    ...overrides,
  });
}

it("SHOULD open the transfer form for an account destination with the amount, date AND accounts", () => {
  const target = goalRecordTarget(item());

  expect(target.modal).toBe("add_new_transaction");
  expect(target.params).toMatchObject({
    goalAmount: "88500",
    goalDate: "2026-12-05T03:00:00.000Z",
    goalDescription: "Save for Emergency",
    goalFromAccountId: "account-1",
    goalToAccountId: "account-2",
    inboxItemId: "item-1",
    ownerId: "owner-1",
  });
  expect(JSON.parse(target.params.goalContext).id).toBe("goal-1");
});

it("SHOULD open the operation form for a contribution with the asset", () => {
  const target = goalRecordTarget(
    item({ assetId: "asset-1", kind: "CONTRIBUTION", toAccountId: undefined }),
  );

  expect(target.modal).toBe("investment_operation");
  expect(target.params).toMatchObject({
    assetId: "asset-1",
    goalFromAccountId: "account-1",
    inboxItemId: "item-1",
  });
  expect(target.params.goalToAccountId).toBeUndefined();
});

it("SHOULD switch to the other modal keeping the typed amount AND date", () => {
  const toAsset = goalRecordTarget(
    item(),
    { id: "asset-1", kind: "ASSET" },
    { amount: 50000, date: "2026-12-10T03:00:00.000Z" },
  );
  const toAccount = goalRecordTarget(
    item({ assetId: "asset-1", kind: "CONTRIBUTION" }),
    { id: "account-2", kind: "ACCOUNT" },
  );

  expect(toAsset.modal).toBe("investment_operation");
  expect(toAsset.params).toMatchObject({
    assetId: "asset-1",
    goalAmount: "50000",
    goalDate: "2026-12-10T03:00:00.000Z",
  });
  expect(toAccount.modal).toBe("add_new_transaction");
  expect(toAccount.params.goalToAccountId).toBe("account-2");
});

it("SHOULD fall back to empty ids WHEN the item has no origin or destination", () => {
  const target = goalRecordTarget(
    item({ accountId: null, goal: undefined, toAccountId: undefined }),
  );

  expect(target.params.goalFromAccountId).toBe("");
  expect(target.params.goalToAccountId).toBe("");
  expect(target.params.goalContext).toBe("null");
});

it("SHOULD compute what is left, complete AND ahead", () => {
  expect(goalEffect(goal, 50000)).toEqual({ amount: 38500, kind: "left" });
  expect(goalEffect(goal, 88500)).toEqual({ kind: "complete" });
  expect(goalEffect(goal, 120000)).toEqual({ amount: 31500, kind: "ahead" });
});

it("SHOULD offer distinct positive chips", () => {
  expect(goalChips(goal, 88500)).toEqual([88500, 44250, 138500]);
  expect(goalChips({ needed: 100 }, 100)).toEqual([100, 50]);
  expect(goalChips({ needed: 0 }, 0)).toEqual([]);
});

it("SHOULD parse the context only WHEN it is a goal", () => {
  expect(parseGoalContext(JSON.stringify(goal))?.name).toBe("Emergency");
  expect(parseGoalContext(undefined)).toBeUndefined();
  expect(parseGoalContext("null")).toBeUndefined();
  expect(parseGoalContext("{not json")).toBeUndefined();
});

it("SHOULD build the target from the typed values", () => {
  const input = {
    amount: 1000,
    context: "{}",
    date: "2026-12-10T03:00:00.000Z",
    description: "x",
    fromAccountId: "account-1",
    inboxItemId: "item-1",
    ownerId: "owner-1",
  };

  expect(
    buildGoalTarget({ ...input, destination: { id: "a", kind: "ASSET" } }),
  ).toMatchObject({
    modal: "investment_operation",
    params: { assetId: "a", goalAmount: "1000", goalDate: input.date },
  });
  expect(
    buildGoalTarget({ ...input, destination: { id: "b", kind: "ACCOUNT" } }),
  ).toMatchObject({
    modal: "add_new_transaction",
    params: { goalToAccountId: "b", inboxSource: "@source/goal" },
  });
});
