import { FieldInvalid } from "@domain/entities/errors";

import { calendarDateToIso } from "./calendarDate";
import { apiRecurringTransaction } from "./mocks/Recurrence.mocks";
import { mocks, setup } from "./mocks/TransactionModel.mocks";
import TransactionModel from "./TransactionModel";

it("SHOULD the TransactionModel has all params (value as a decimal string, date as an ISO string)", () => {
  const result = setup();

  expect(result).toHaveProperty("id", mocks.json.id);
  expect(result).toHaveProperty("category", mocks.json.category.name);
  expect(result).toHaveProperty("categoryId", mocks.json.categoryId);
  expect(result).toHaveProperty("accountId", mocks.json.accountId);
  expect(result).toHaveProperty("date", calendarDateToIso(mocks.json.date));
  expect(result).toHaveProperty("description", mocks.json.description);
  expect(result).toHaveProperty("owner", mocks.json.owner);
  expect(result).toHaveProperty("ownerId", mocks.json.ownerId);
  expect(result).toHaveProperty("type", mocks.json.type);
  expect(result).toHaveProperty("value", "100.00");
});

it("SHOULD fromJSON read the API payload: cents -> decimal string, date-only -> ISO, category name from the embedded summary", () => {
  const modelFromJson = TransactionModel.fromJSON({
    ...mocks.json,
    account: { icon: "bank", id: mocks.json.accountId, name: "Checking" },
    category: {
      icon: "cart",
      iconColor: "#2E7D32",
      id: mocks.json.categoryId,
      name: mocks.json.category.name,
    },
    createdAt: "2026-10-04T12:00:00.000Z",
    updatedAt: "2026-10-04T12:00:00.000Z",
  });

  expect(modelFromJson).toStrictEqual(setup());
});

it("SHOULD toJSON return the API shape (cents, date-only, category object)", () => {
  expect(setup().toJSON()).toStrictEqual(mocks.json);
});

it.each([
  [23490, "234.90"],
  [5, "0.05"],
  [100, "1.00"],
])("SHOULD render %i cents as %s", (cents, text) => {
  expect(TransactionModel.fromJSON({ ...mocks.json, value: cents }).value).toBe(
    text,
  );
});

it("SHOULD fall back to an empty category name WHEN the payload has no category", () => {
  expect(
    TransactionModel.fromJSON({ ...mocks.json, category: undefined }).category,
  ).toBe("");
});

it("SHOULD round-trip toJSON and fromJSON for a model that came from the API (repository cache)", () => {
  const model = setup();

  expect(TransactionModel.fromJSON(model.toJSON())).toStrictEqual(model);
});

it("SHOULD throw FieldInvalid WHEN the stored value text cannot be converted to cents", () => {
  const model = setup();
  model.value = "abc";

  expect(() => model.toJSON()).toThrow(FieldInvalid);
});

it("SHOULD read the external lock of an income row AND write it back (spec 107)", () => {
  const model = TransactionModel.fromJSON({
    ...mocks.json,
    externalLock: "INVESTMENT",
  });

  expect(model.externalLock).toBe("INVESTMENT");
  expect(model.toJSON()).toMatchObject({ externalLock: "INVESTMENT" });
  expect(TransactionModel.fromJSON(mocks.json).toJSON()).not.toHaveProperty(
    "externalLock",
  );
});

it("SHOULD read the system category key and excludeFromTotals from the embedded category AND write them back", () => {
  const model = TransactionModel.fromJSON({
    ...mocks.json,
    category: {
      excludeFromTotals: true,
      name: "Balance adjustment",
      systemKey: "BALANCE_ADJUSTMENT",
    },
  });

  expect(model.systemKey).toBe("BALANCE_ADJUSTMENT");
  expect(model.excludeFromTotals).toBe(true);
  expect(model.toJSON().category).toEqual({
    excludeFromTotals: true,
    name: "Balance adjustment",
    systemKey: "BALANCE_ADJUSTMENT",
  });
});

it("SHOULD treat a regular category as not excluded and without a key", () => {
  const model = setup();

  expect(model.excludeFromTotals).toBe(false);
  expect(model.systemKey).toBeUndefined();
});

it("SHOULD read AND write the projected flag, false by default (spec 096)", () => {
  const projected = TransactionModel.fromJSON({
    ...mocks.json,
    projected: true,
  });

  expect(projected.projected).toBe(true);
  expect(projected.toJSON().projected).toBe(true);
  expect(TransactionModel.fromJSON(mocks.json).projected).toBe(false);
  expect(
    TransactionModel.fromLeanJSON({ ...mocks.json, projected: true }, {})
      .projected,
  ).toBe(true);
});

it("SHOULD read the paid status AND default to paid WHEN the API sends none (spec 033)", () => {
  const withStatus = TransactionModel.fromJSON({ ...mocks.json, paid: false });
  const withoutStatus = TransactionModel.fromJSON({
    ...mocks.json,
    paid: undefined,
  });

  expect(withStatus.paid).toBe(false);
  expect(withStatus.toJSON().paid).toBe(false);
  expect(withoutStatus.paid).toBe(true);
});

it("SHOULD read AND write the recurring series fields (spec 034)", () => {
  const model = TransactionModel.fromJSON(apiRecurringTransaction);

  expect(model).toMatchObject({
    occurrenceCount: 12,
    occurrenceNumber: 1,
    recurrenceFrequency: { interval: 2, unit: "MONTH" },
    recurrenceId: "recurrence-1",
  });
  expect(model.toJSON()).toMatchObject({
    occurrenceCount: 12,
    occurrenceNumber: 1,
    recurrenceFrequency: { interval: 2, unit: "MONTH" },
    recurrenceId: "recurrence-1",
  });
});

it("SHOULD leave the series fields empty outside a recurring series", () => {
  const model = TransactionModel.fromJSON({
    ...apiRecurringTransaction,
    occurrenceCount: null,
    occurrenceNumber: null,
    recurrenceFrequency: null,
    recurrenceId: null,
  });

  expect(model.recurrenceId).toBeUndefined();
  expect(model.toJSON()).toMatchObject({
    occurrenceCount: null,
    occurrenceNumber: null,
    recurrenceFrequency: null,
    recurrenceId: null,
  });
});

it("SHOULD read the currency of the API AND fall back to BRL WHEN it is missing", () => {
  const withoutCurrency: Record<string, unknown> = { ...mocks.json };

  delete withoutCurrency.currency;

  expect(
    TransactionModel.fromJSON({ ...mocks.json, currency: "USD" }).currency,
  ).toBe("USD");
  expect(TransactionModel.fromJSON(withoutCurrency).currency).toBe("BRL");
});

it("SHOULD read notes from the API and treat null as no note (spec 059)", () => {
  expect(
    TransactionModel.fromJSON({ ...mocks.json, notes: "Casa\nAeroporto" })
      .notes,
  ).toBe("Casa\nAeroporto");
  expect(
    TransactionModel.fromJSON({ ...mocks.json, notes: null }).notes,
  ).toBeUndefined();
  expect(
    TransactionModel.fromJSON({
      ...mocks.json,
      notes: "Casa",
    }).toJSON().notes,
  ).toBe("Casa");
});

describe("fromLeanJSON (spec 079)", () => {
  const lookups = {
    categories: {
      c1: { name: "Food" },
      c2: {
        excludeFromTotals: true,
        name: "Adjustment",
        systemKey: "BALANCE_ADJUSTMENT",
      },
    },
    tags: { g1: { name: "home" } },
  };
  const item = {
    accountId: "a1",
    categoryId: "c1",
    currency: "BRL",
    date: "2026-11-03",
    description: "Groceries",
    id: "t1",
    owner: "USER",
    ownerId: "u1",
    paid: true,
    tagIds: ["g1"],
    type: "EXPENSE",
    value: 1250,
  };

  it("SHOULD equal the model of the equivalent nested payload", () => {
    const nested = {
      ...item,
      category: { excludeFromTotals: false, name: "Food", systemKey: null },
      tags: [{ id: "g1", name: "home" }],
    };

    expect(TransactionModel.fromLeanJSON(item, lookups).toJSON()).toEqual(
      TransactionModel.fromJSON(nested).toJSON(),
    );
  });

  it("SHOULD read the system key and excludeFromTotals from the lookup", () => {
    const model = TransactionModel.fromLeanJSON(
      { ...item, categoryId: "c2" },
      lookups,
    );

    expect(model.excludeFromTotals).toBe(true);
    expect(model.systemKey).toBe("BALANCE_ADJUSTMENT");
  });

  it("SHOULD give no tags WHEN tagIds is absent AND an empty name WHEN the lookup is missing", () => {
    const noTags: Record<string, unknown> = { ...item };

    delete noTags.tagIds;

    expect(TransactionModel.fromLeanJSON(noTags, lookups).tags).toEqual([]);
    expect(
      TransactionModel.fromLeanJSON({ ...item, categoryId: "zz" }, lookups)
        .category,
    ).toBe("");
  });
});

describe("transfer rows (spec 098)", () => {
  const item = {
    accountId: "acc-1",
    categoryId: "cat-out",
    currency: "BRL",
    date: "2026-11-04",
    description: "Send",
    id: "row-out",
    owner: "USER",
    ownerId: "owner-1",
    paid: true,
    transferId: "transfer-1",
    type: "EXPENSE",
    value: 500000,
  };
  const lookups = {
    categories: {
      "cat-out": { excludeFromTotals: true, name: "Transfer out" },
    },
    tags: {},
    transfers: {
      "transfer-1": {
        amountIn: 92000,
        amountOut: 500000,
        currencyIn: "USD",
        currencyOut: "BRL",
        dateIn: "2026-11-06",
        dateOut: "2026-11-04",
        feeTransactionId: "row-fee",
        fromAccountId: "acc-1",
        toAccountId: "acc-2",
      },
    },
  };

  it("SHOULD join the transfer lookup with decimal amounts AND keep the ids", () => {
    const model = TransactionModel.fromLeanJSON(item, lookups);

    expect(model.transferId).toBe("transfer-1");
    expect(model.transfer).toMatchObject({
      amountIn: "920.00",
      amountOut: "5000.00",
      counterpartHidden: false,
      currencyIn: "USD",
      feeTransactionId: "row-fee",
      fromAccountId: "acc-1",
      toAccountId: "acc-2",
    });
  });

  it("SHOULD flag a hidden counterpart AND leave its fields empty", () => {
    const model = TransactionModel.fromLeanJSON(item, {
      ...lookups,
      transfers: {
        "transfer-1": {
          amountIn: null,
          amountOut: 500000,
          counterpartHidden: true,
          currencyIn: "USD",
          currencyOut: "BRL",
          dateIn: "2026-11-06",
          dateOut: "2026-11-04",
          fromAccountId: "acc-1",
        },
      },
    });

    expect(model.transfer).toMatchObject({
      amountIn: undefined,
      counterpartHidden: true,
      toAccountId: undefined,
    });
  });

  it("SHOULD have no transfer WHEN the row is not one AND round-trip it through the cache JSON", () => {
    expect(
      TransactionModel.fromLeanJSON({ ...item, transferId: undefined }, lookups)
        .transfer,
    ).toBeUndefined();

    const model = TransactionModel.fromLeanJSON(item, lookups);
    const again = TransactionModel.fromJSON(
      JSON.parse(JSON.stringify(model.toJSON())),
    );

    expect(again.transferId).toBe("transfer-1");
    expect(again.transfer).toEqual(model.transfer);
  });
});

describe("estimated local-currency row (spec 145)", () => {
  const api = {
    accountId: "a1",
    categoryId: "c1",
    currency: "BRL",
    date: "2027-04-14",
    description: "Jantar",
    estimated: true,
    id: "tx-1",
    local: {
      fxRate: "6.123400",
      originalAmount: 3850,
      originalCurrency: "EUR",
    },
    owner: "USER",
    ownerId: "u1",
    type: "EXPENSE",
    value: 23575,
  };

  it("SHOULD read the estimated flag AND the original amount of a row", () => {
    const model = TransactionModel.fromJSON(api);

    expect(model.estimated).toBe(true);
    expect(model.local).toEqual({
      fxRate: "6.123400",
      originalAmount: 3850,
      originalCurrency: "EUR",
    });
    expect(model.value).toBe("235.75");
  });

  it("SHOULD keep both through the cache JSON", () => {
    const back = TransactionModel.fromJSON(
      TransactionModel.fromJSON(api).toJSON() as never,
    );

    expect(back.estimated).toBe(true);
    expect(back.local?.originalAmount).toBe(3850);
  });

  it("SHOULD read a regular row as not estimated, without a local amount", () => {
    const model = TransactionModel.fromJSON({
      ...api,
      estimated: undefined,
      local: undefined,
    });

    expect(model.estimated).toBe(false);
    expect(model.local).toBeUndefined();
    expect(model.toJSON()).not.toHaveProperty("estimated");
    expect(model.toJSON()).not.toHaveProperty("local");
  });
});

describe("routine link (spec 187)", () => {
  const item = {
    accountId: "a1",
    categoryId: "c1",
    currency: "BRL",
    date: "2026-12-03",
    description: "Vet",
    id: "row-1",
    owner: "USER",
    ownerId: "u1",
    paid: true,
    routineId: "r-1",
    routineTaskId: "t-1",
    type: "EXPENSE",
    value: 12000,
  };
  const lookups = {
    categories: { c1: { name: "Vet" } },
    routines: {
      "r-1": { color: "#3F4AC0", icon: "paw", id: "r-1", name: "Mel's care" },
    },
    routineTasks: { "t-1": { id: "t-1", name: "Yearly vaccine" } },
    tags: {},
  };

  it("SHOULD join the routine AND task lookups (name, color, icon) AND keep the ids", () => {
    const model = TransactionModel.fromLeanJSON(item, lookups);

    expect(model.routineId).toBe("r-1");
    expect(model.routineTaskId).toBe("t-1");
    expect(model.routine).toEqual({
      color: "#3F4AC0",
      icon: "paw",
      name: "Mel's care",
    });
    expect(model.routineTask).toEqual({ name: "Yearly vaccine" });
  });

  it("SHOULD have no routine WHEN the row is not linked OR the routine is unreadable", () => {
    const plain = TransactionModel.fromLeanJSON(
      { ...item, routineId: undefined, routineTaskId: undefined },
      lookups,
    );
    const unreadable = TransactionModel.fromLeanJSON(item, {
      ...lookups,
      routines: undefined,
      routineTasks: undefined,
    });

    expect(plain.routine).toBeUndefined();
    expect(plain.routineId).toBeUndefined();
    expect(plain.toJSON()).not.toHaveProperty("routineId");
    expect(unreadable.routine).toBeUndefined();
    expect(unreadable.routineId).toBe("r-1");
  });

  it("SHOULD round-trip the routine pair through the cache JSON", () => {
    const model = TransactionModel.fromLeanJSON(item, lookups);
    const again = TransactionModel.fromJSON(
      JSON.parse(JSON.stringify(model.toJSON())),
    );

    expect(again.routine).toEqual(model.routine);
    expect(again.routineId).toBe("r-1");
    expect(again.routineTask).toEqual({ name: "Yearly vaccine" });
    expect(again.routineTaskId).toBe("t-1");
  });
});

describe("routineManaged (spec 188)", () => {
  const row = {
    account: { id: "a-1", name: "Main" },
    category: { id: "c-1", name: "Home" },
    date: "2027-03-12",
    description: "Pest control",
    id: "tx-1",
    owner: "USER",
    ownerId: "u-1",
    type: "EXPENSE",
    value: 35000,
  };

  it("SHOULD keep the flag of a series a routine task drives, through the cache", () => {
    const model = TransactionModel.fromJSON({ ...row, routineManaged: true });

    expect(model.routineManaged).toBe(true);
    expect(model.toJSON()).toMatchObject({ routineManaged: true });
  });

  it("SHOULD leave the flag out of an ordinary row", () => {
    const model = TransactionModel.fromJSON(row);

    expect(model.routineManaged).toBeUndefined();
    expect(model.toJSON()).not.toHaveProperty("routineManaged");
  });
});
