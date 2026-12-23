import { ApiBusinessError, FinancingRefused } from "@domain/entities/errors";
import { api as http } from "@infrastructure/api";

import financingApi from "./api";

jest.mock("@infrastructure/api", () => ({
  api: { delete: jest.fn(), get: jest.fn(), patch: jest.fn(), post: jest.fn() },
}));

const mockedHttp = jest.mocked(http);
const ctx = { locale: "pt-BR", today: "2027-01-15" };
const empty = {};

beforeEach(() => jest.clearAllMocks());

it("SHOULD list with the owners, the status AND the client context", async () => {
  mockedHttp.get.mockResolvedValueOnce({ items: [], totals: {} });

  await financingApi.list({
    ...ctx,
    ownerIds: ["o1", "o2"],
    status: "PAID_OFF",
  });

  expect(mockedHttp.get).toHaveBeenCalledWith(
    "/v1/finance/financings?ownerId=o1&ownerId=o2&status=PAID_OFF&today=2027-01-15&locale=pt-BR",
  );
});

it("SHOULD answer an empty list without a request WHEN there is no owner", async () => {
  const list = await financingApi.list({
    ...ctx,
    ownerIds: [],
    status: "ACTIVE",
  });

  expect(list.items).toEqual([]);
  expect(mockedHttp.get).not.toHaveBeenCalled();
});

it("SHOULD read one financing AND a history page with its cursor", async () => {
  mockedHttp.get.mockResolvedValueOnce({
    financing: {},
    history: {},
    schedule: [],
  });
  mockedHttp.get.mockResolvedValue({ items: [] });

  await financingApi.get({ ...ctx, id: "f1" });
  await financingApi.getHistory({ ...ctx, cursor: "30", id: "f1" });
  await financingApi.getHistory({ id: "f1", today: "2027-01-15" });

  expect(mockedHttp.get).toHaveBeenNthCalledWith(
    1,
    "/v1/finance/financings/f1?today=2027-01-15&locale=pt-BR",
  );
  expect(mockedHttp.get).toHaveBeenNthCalledWith(
    2,
    "/v1/finance/financings/f1/history?today=2027-01-15&locale=pt-BR&cursor=30",
  );
  expect(mockedHttp.get).toHaveBeenNthCalledWith(
    3,
    "/v1/finance/financings/f1/history?today=2027-01-15",
  );
});

it("SHOULD send the form without today and locale on create, preview AND update", async () => {
  mockedHttp.post.mockResolvedValue(empty);
  mockedHttp.patch.mockResolvedValue(empty);
  const form = {
    ...ctx,
    accountId: "a",
    amortizationMode: "REDUCE_TERM",
    categoryId: "c",
    fees: [],
    name: "Car",
    owner: "USER",
    ownerId: "u",
    paymentDay: 5,
    principal: 100,
    rateUnit: "MONTH",
    rateValue: 1,
    startMonth: "2027-01",
  } as never;

  await financingApi.create(form);
  await financingApi.preview(form);
  await financingApi.update({ ...ctx, id: "f1", name: "New" });

  const sent = mockedHttp.post.mock.calls[0][1] as Record<string, unknown>;

  expect(sent).not.toHaveProperty("today");
  expect(sent).not.toHaveProperty("locale");
  expect(sent).toMatchObject({ name: "Car", principal: 100 });
  expect(mockedHttp.post.mock.calls[1][0]).toContain(
    "/v1/finance/financings/preview?",
  );
  expect(mockedHttp.patch).toHaveBeenCalledWith(
    "/v1/finance/financings/f1?today=2027-01-15&locale=pt-BR",
    { name: "New" },
  );
});

it("SHOULD post the actions to their routes without the context in the body", async () => {
  mockedHttp.post.mockResolvedValue({ financing: {} });

  await financingApi.amortize({
    ...ctx,
    amount: 10,
    date: "2027-01-10",
    id: "f1",
    mode: "REDUCE_TERM",
  });
  await financingApi.adjustBalance({
    ...ctx,
    balance: 5,
    date: "2027-01-10",
    id: "f1",
  });
  await financingApi.changeTerm({ ...ctx, id: "f1", installments: 10 });
  await financingApi.simulate({ ...ctx, amount: 10, id: "f1" });

  const urls = mockedHttp.post.mock.calls.map(
    (call) => String(call[0]).split("?")[0],
  );

  expect(urls).toEqual([
    "/v1/finance/financings/f1/amortizations",
    "/v1/finance/financings/f1/balance-adjustments",
    "/v1/finance/financings/f1/term",
    "/v1/finance/financings/f1/simulate",
  ]);
  expect(mockedHttp.post.mock.calls[0][1]).toEqual({
    amount: 10,
    date: "2027-01-10",
    mode: "REDUCE_TERM",
  });
});

it("SHOULD delete a financing AND one of its events", async () => {
  mockedHttp.delete.mockResolvedValue({});

  await financingApi.delete({ ...ctx, id: "f1" });
  await financingApi.deleteEvent({ ...ctx, eventId: "e1", id: "f1" });

  expect(mockedHttp.delete).toHaveBeenNthCalledWith(
    1,
    "/v1/finance/financings/f1?today=2027-01-15&locale=pt-BR",
  );
  expect(mockedHttp.delete).toHaveBeenNthCalledWith(
    2,
    "/v1/finance/financings/f1/events/e1?today=2027-01-15&locale=pt-BR",
  );
});

describe("errors", () => {
  function refusedBy(message: string) {
    return new ApiBusinessError(message, 422);
  }

  it.each([
    [
      "The account must be an active BRL account of the same owner",
      "FINANCING_ACCOUNT_INVALID",
    ],
    [
      "The category must be an active expense category of the same owner",
      "FINANCING_CATEGORY_INVALID",
    ],
    ["The date cannot be in the future", "FINANCING_DATE_IN_FUTURE"],
    ["This financing is paid off", "FINANCING_PAID_OFF"],
    [
      "The term must be between 1 and 600 installments",
      "FINANCING_TERM_INVALID",
    ],
    [
      "The installment must be above the minimum of 157871",
      "FINANCING_INSTALLMENT_TOO_LOW",
    ],
    ["FINANCING_INSTALLMENT_TOO_LOW", "FINANCING_INSTALLMENT_TOO_LOW"],
    ["Something else", "UNKNOWN"],
  ])("SHOULD map the 422 '%s' to %s", async (message, reason) => {
    mockedHttp.post.mockRejectedValueOnce(refusedBy(message));

    const error = await financingApi
      .changeTerm({ ...ctx, id: "f1", installments: 10 })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(FinancingRefused);
    expect((error as FinancingRefused).reason).toBe(reason);
  });

  it("SHOULD wrap an unknown failure in a generic error from every method", async () => {
    mockedHttp.get.mockRejectedValue(new Error("down"));
    mockedHttp.post.mockRejectedValue(new Error("down"));
    mockedHttp.patch.mockRejectedValue(new Error("down"));
    mockedHttp.delete.mockRejectedValue(new Error("down"));

    for (const call of [
      financingApi.get({ ...ctx, id: "f" }),
      financingApi.getHistory({ ...ctx, id: "f" }),
      financingApi.list({ ...ctx, ownerIds: ["o"], status: "ACTIVE" }),
      financingApi.create({} as never),
      financingApi.preview({} as never),
      financingApi.simulate({ ...ctx, amount: 1, id: "f" }),
      financingApi.amortize({ ...ctx, amount: 1, date: "d", id: "f" }),
      financingApi.adjustBalance({ ...ctx, balance: 1, date: "d", id: "f" }),
      financingApi.changeTerm({ ...ctx, id: "f", installments: 1 }),
      financingApi.update({ ...ctx, id: "f" }),
      financingApi.delete({ ...ctx, id: "f" }),
      financingApi.deleteEvent({ ...ctx, eventId: "e", id: "f" }),
    ]) {
      await expect(call).rejects.toMatchObject({ name: "GenericError" });
    }
  });
});

describe("spec 171", () => {
  it("SHOULD send exactly the term field the owner chose to the term route", async () => {
    mockedHttp.post.mockResolvedValue({});

    await financingApi.changeTerm({
      ...ctx,
      id: "f1",
      installmentAmount: 350000,
    });
    await financingApi.changeTerm({
      ...ctx,
      id: "f1",
      monthlyAmortization: 250000,
    });

    expect(mockedHttp.post).toHaveBeenNthCalledWith(
      1,
      "/v1/finance/financings/f1/term?today=2027-01-15&locale=pt-BR",
      { installmentAmount: 350000 },
    );
    expect(mockedHttp.post).toHaveBeenNthCalledWith(
      2,
      "/v1/finance/financings/f1/term?today=2027-01-15&locale=pt-BR",
      { monthlyAmortization: 250000 },
    );
  });

  it("SHOULD send the installment amount on create AND preview", async () => {
    mockedHttp.post.mockResolvedValue({});
    const form = { ...ctx, installmentAmount: 300000, name: "Car" } as never;

    await financingApi.create(form);
    await financingApi.preview(form);

    expect(mockedHttp.post.mock.calls[0][1]).toEqual({
      installmentAmount: 300000,
      name: "Car",
    });
    expect(mockedHttp.post.mock.calls[1][1]).toEqual({
      installmentAmount: 300000,
      name: "Car",
    });
  });
});
