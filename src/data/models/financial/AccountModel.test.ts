import AccountModel from "./AccountModel";
import { mocks, setup } from "./mocks/AccountModel.mocks";

it("SHOULD the AccountModel has all params (balance as a decimal number)", () => {
  const result = setup();

  expect(result).toHaveProperty("id", mocks.json.id);
  expect(result).toHaveProperty("balance", 1520.75);
  expect(result).toHaveProperty("icon", mocks.json.icon);
  expect(result).toHaveProperty("name", mocks.json.name);
  expect(result).toHaveProperty("owner", mocks.json.owner);
  expect(result).toHaveProperty("ownerId", mocks.json.ownerId);
  expect(result).toHaveProperty("status", mocks.json.status);
});

it("SHOULD fromJSON read the API camelCase JSON AND convert cents to the decimal balance", () => {
  const modelFromJson = AccountModel.fromJSON({
    ...mocks.json,
    createdAt: "2026-10-04T12:00:00.000Z",
    updatedAt: "2026-10-04T12:00:00.000Z",
  });

  expect(modelFromJson).toStrictEqual(setup());
});

it("SHOULD toJSON return the API shape with the balance in cents", () => {
  expect(setup().toJSON()).toStrictEqual(mocks.json);
});

it("SHOULD keep a negative balance exact in both directions", () => {
  const model = AccountModel.fromJSON({ ...mocks.json, balance: -5050 });

  expect(model.balance).toBe(-50.5);
  expect(model.toJSON().balance).toBe(-5050);
});

it("SHOULD round-trip toJSON and fromJSON (repository cache)", () => {
  const model = setup();

  expect(AccountModel.fromJSON(model.toJSON())).toStrictEqual(model);
});

it("SHOULD expose the projected balance as a decimal AND write it back in cents", () => {
  const model = setup();

  expect(model.projectedBalance).toBe(1500);
  expect(model.toJSON().projectedBalance).toBe(150000);
});

it("SHOULD default the projected balance to the balance WHEN the payload has none", () => {
  const model = AccountModel.fromJSON({
    ...mocks.json,
    projectedBalance: undefined,
  });

  expect(model.projectedBalance).toBe(1520.75);
});

it("SHOULD read the currency of the API AND fall back to BRL WHEN it is missing or unknown", () => {
  const withoutCurrency: Record<string, unknown> = { ...mocks.json };

  delete withoutCurrency.currency;

  expect(
    AccountModel.fromJSON({ ...mocks.json, currency: "USD" }).currency,
  ).toBe("USD");
  expect(AccountModel.fromJSON(withoutCurrency).currency).toBe("BRL");
  expect(
    AccountModel.fromJSON({ ...mocks.json, currency: "XYZ" }).currency,
  ).toBe("BRL");
  expect(
    AccountModel.fromJSON({ ...mocks.json, currency: "EUR" }).toJSON().currency,
  ).toBe("EUR");
});

it("SHOULD read isFavorite from the API AND default to false WHEN it is missing (spec 094)", () => {
  const { isFavorite, ...withoutFlag } = mocks.json;

  expect(isFavorite).toBe(false);
  expect(
    AccountModel.fromJSON({ ...mocks.json, isFavorite: true }).isFavorite,
  ).toBe(true);
  expect(AccountModel.fromJSON(withoutFlag).isFavorite).toBe(false);
  expect(
    AccountModel.fromJSON({ ...mocks.json, isFavorite: true }).toJSON(),
  ).toHaveProperty("isFavorite", true);
});

it("SHOULD read the type AND fall back to CHECKING WHEN it is missing or unknown (spec 101)", () => {
  const { type, ...withoutType } = mocks.json;

  expect(type).toBe("BROKERAGE");
  expect(AccountModel.fromJSON(mocks.json).type).toBe("BROKERAGE");
  expect(AccountModel.fromJSON(withoutType).type).toBe("CHECKING");
  expect(AccountModel.fromJSON({ ...mocks.json, type: "FOO" }).type).toBe(
    "CHECKING",
  );
  expect(
    AccountModel.fromJSON({ ...mocks.json, type: "SAVINGS" }).toJSON().type,
  ).toBe("SAVINGS");
});

it('SHOULD read the open "To record" share of the projected balance, in decimals and back in cents (spec 166)', () => {
  const model = AccountModel.fromJSON({
    ...mocks.json,
    inboxAmount: -10000,
    inboxCount: 2,
  });

  expect(model.inboxAmount).toBe(-100);
  expect(model.inboxCount).toBe(2);
  expect(model.toJSON()).toMatchObject({ inboxAmount: -10000, inboxCount: 2 });
});
