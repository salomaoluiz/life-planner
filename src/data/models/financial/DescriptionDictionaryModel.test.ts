import DescriptionDictionaryModel from "./DescriptionDictionaryModel";

const payload = {
  entries: [
    {
      a: "acc-1",
      cur: "BRL",
      d: "Netflix",
      f: 5590,
      g: ["tag-1"],
      k: "cat-1",
      n: 4,
      o: "user-1",
      s: 2.5,
      t: "EXPENSE",
      u: "2026-11-20",
    },
    {
      c: "card-1",
      cur: "USD",
      d: "Über Eats",
      k: "cat-2",
      n: 1,
      o: "family-1",
      s: 0.4,
      t: "INCOME",
      u: "2026-10-01",
    },
  ],
  lookups: {
    accounts: {
      "acc-1": {
        currency: "BRL",
        name: "Nubank",
        ownerId: "user-1",
        status: "ACTIVE",
      },
    },
    cards: {},
    categories: {
      "cat-1": {
        color: "#fff",
        icon: "film",
        name: "Streaming",
        scope: ["user-1"],
        status: "ACTIVE",
        type: "EXPENSE",
      },
    },
    tags: { "tag-1": { name: "casa" } },
  },
  version: 1,
};

it("SHOULD map the short keys and seed the last amounts from the fixed amount", () => {
  const entity = DescriptionDictionaryModel.fromJSON(payload);

  expect(entity.version).toBe(1);
  expect(entity.entries[0]).toEqual({
    accountId: "acc-1",
    amounts: [5590, 5590, 5590],
    categoryId: "cat-1",
    count: 4,
    creditCardId: undefined,
    currency: "BRL",
    description: "Netflix",
    fixedAmount: 5590,
    key: "netflix",
    lastUsedAt: "2026-11-20",
    ownerId: "user-1",
    score: 2.5,
    tagIds: ["tag-1"],
    type: "EXPENSE",
  });
});

it("SHOULD normalize the key once (accents, case) and default the optional fields", () => {
  const [, second] = DescriptionDictionaryModel.fromJSON(payload).entries;

  expect(second.key).toBe("uber eats");
  expect(second.amounts).toEqual([]);
  expect(second.fixedAmount).toBeUndefined();
  expect(second.tagIds).toEqual([]);
  expect(second.creditCardId).toBe("card-1");
});

it("SHOULD map the lookups", () => {
  const { lookups } = DescriptionDictionaryModel.fromJSON(payload);

  expect(lookups.accounts["acc-1"].name).toBe("Nubank");
  expect(lookups.categories["cat-1"].scope).toEqual(["user-1"]);
  expect(lookups.tags["tag-1"]).toEqual({ name: "casa" });
});

it("SHOULD survive an empty body", () => {
  expect(DescriptionDictionaryModel.fromJSON({})).toEqual({
    entries: [],
    lookups: { accounts: {}, cards: {}, categories: {}, tags: {} },
    version: 1,
  });
});
