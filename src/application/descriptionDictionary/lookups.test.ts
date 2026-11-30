import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import TagDTO from "@application/dto/financial/TagDTO";

import { buildSavedLookups } from "./lookups";

const category = new CategoryDTO({
  icon: "film",
  iconColor: "#fff",
  id: "cat-1",
  name: "Streaming",
  owner: "USER",
  ownerId: "user-1",
  type: "EXPENSE",
});

it("SHOULD map the account, the category and the tags WHEN there is no card", () => {
  const lookups = buildSavedLookups({
    account: new AccountDTO({
      balance: 0,
      icon: "bank",
      id: "acc-1",
      name: "Nubank",
      owner: "USER",
      ownerId: "user-1",
      status: "ACTIVE",
    }),
    category,
    tags: [
      new TagDTO({ id: "t1", name: "casa", owner: "USER", ownerId: "user-1" }),
    ],
  });

  expect(lookups.accounts).toEqual({
    "acc-1": {
      currency: "BRL",
      name: "Nubank",
      ownerId: "user-1",
      status: "ACTIVE",
    },
  });
  expect(lookups.cards).toBeUndefined();
  expect(lookups.categories?.["cat-1"]).toEqual({
    color: "#fff",
    icon: "film",
    name: "Streaming",
    scope: ["user-1"],
    status: "ACTIVE",
    type: "EXPENSE",
  });
  expect(lookups.tags).toEqual({ t1: { name: "casa" } });
});
