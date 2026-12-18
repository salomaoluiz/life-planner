import TransactionModel from "@data/models/financial/TransactionModel";
import {
  ApiBusinessError,
  FieldInvalid,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
  GenericError,
  InboxItemNotOpen,
} from "@domain/entities/errors";

import {
  mocks,
  setup,
  setupThrowable,
  spies,
} from "./mocks/createTransaction.mocks";

const TODAY_URL = /^\/v1\/finance\/transactions\?today=\d{4}-\d{2}-\d{2}$/;

it("SHOULD POST /v1/finance/transactions with the value in cents AND the date as YYYY-MM-DD (the category name is NOT sent)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  const result = await setup();

  expect(spies.post).toHaveBeenCalledWith(expect.stringMatching(TODAY_URL), {
    accountId: mocks.params.accountId,
    categoryId: mocks.params.categoryId,
    date: "2026-10-03",
    description: "Weekly groceries",
    owner: "USER",
    ownerId: mocks.params.ownerId,
    type: "EXPENSE",
    value: 23490,
  });
  expect(result).toEqual(
    TransactionModel.fromLeanJSON(mocks.apiTransaction, mocks.lookups),
  );
});

it("SHOULD send projected for a projected card purchase (spec 096)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ projected: true });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ projected: true }),
  );
});

it("SHOULD send the local-currency entry of a trip expense (spec 145)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);
  const local = {
    fxRate: "6.1234",
    fxRateSource: "AWESOMEAPI" as const,
    originalAmount: 3850,
    originalCurrency: "EUR",
  };

  await setup({ local, tripId: "trip-1", value: "235.75" });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ local, tripId: "trip-1", value: 23575 }),
  );
});

it.each([
  ["234.90", 23490],
  ["234,90", 23490],
  ["234.9", 23490],
  ["0.29", 29],
])("SHOULD send %j as %i cents", async (value, cents) => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ value });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ value: cents }),
  );
});

it.each(["", "abc", "-5", "1.234,56", "1e3"])(
  "SHOULD throw FieldInvalid WITHOUT calling the API for the value %j",
  async (value) => {
    expect(await setupThrowable({ value })).toBeInstanceOf(FieldInvalid);
    expect(spies.post).not.toHaveBeenCalled();
  },
);

it("SHOULD throw FieldInvalid WITHOUT calling the API for an invalid date", async () => {
  expect(await setupThrowable({ date: "not a date" })).toBeInstanceOf(
    FieldInvalid,
  );
  expect(spies.post).not.toHaveBeenCalled();
});

it("SHOULD map 400 to FieldInvalid, 403 to FinancialOwnerNotAllowed AND 404 (account / category not found) to FinancialNotFound", async () => {
  spies.post.mockRejectedValueOnce(
    new ApiBusinessError("Validation Failed", 400),
  );
  expect(await setupThrowable()).toBeInstanceOf(FieldInvalid);

  spies.post.mockRejectedValueOnce(
    new ApiBusinessError("Owner not accessible", 403),
  );
  expect(await setupThrowable()).toBeInstanceOf(FinancialOwnerNotAllowed);

  spies.post.mockRejectedValueOnce(
    new ApiBusinessError("Account not found", 404),
  );
  expect(await setupThrowable()).toBeInstanceOf(FinancialNotFound);
});

it("SHOULD wrap unknown errors in GenericError with the owner id only (no description, no amount)", async () => {
  spies.post.mockRejectedValueOnce(new Error("boom"));

  const error = await setupThrowable();

  expect(error).toBeInstanceOf(GenericError);
  expect(error).toHaveProperty("context", {
    datasource: "TransactionDatasource - createTransaction",
    error: expect.any(Error),
    ownerId: mocks.params.ownerId,
  });
});

it("SHOULD send paid WHEN the form chose it (spec 033)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ paid: false });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ paid: false }),
  );
});

it("SHOULD send the notes WHEN given (spec 059)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ notes: "Casa → Aeroporto" });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ notes: "Casa → Aeroporto" }),
  );
});

it("SHOULD send the inbox item to record AND map 409 INBOX_ITEM_NOT_OPEN (spec 165)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ inboxItemId: "inbox-1" });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ inboxItemId: "inbox-1" }),
  );

  spies.post.mockRejectedValueOnce(
    new ApiBusinessError(
      "This item was already recorded or discarded",
      409,
      {},
      { code: "INBOX_ITEM_NOT_OPEN" },
    ),
  );

  expect(await setupThrowable({ inboxItemId: "inbox-1" })).toBeInstanceOf(
    InboxItemNotOpen,
  );
});

it("SHOULD send invoiceMonth WHEN a card purchase picked another invoice (spec 095)", async () => {
  spies.post.mockResolvedValueOnce(mocks.apiResponse);

  await setup({ invoiceMonth: "2026-11" });

  expect(spies.post).toHaveBeenCalledWith(
    expect.stringMatching(TODAY_URL),
    expect.objectContaining({ invoiceMonth: "2026-11" }),
  );
});
