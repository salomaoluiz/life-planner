import ApiTokenModel from "./ApiTokenModel";

const payload = {
  createdAt: "2026-12-16T15:02:11Z",
  expiresAt: null,
  id: "token-1",
  lastUsedAt: "2026-12-16T16:02:11Z",
  name: "iPhone Carteira",
  owner: "FAMILY",
  ownerId: "family-1",
  ownerName: "Família Silva",
  prefix: "9fQx",
  scope: "FINANCE_INBOX_CREATE",
  state: "ACTIVE",
};

it("SHOULD map an API token", () => {
  const token = ApiTokenModel.fromJSON(payload);

  expect(token).toMatchObject({
    ...payload,
    owner: "FAMILY",
  });
});

it("SHOULD map a personal token WITHOUT owner name AND tolerate missing fields", () => {
  const token = ApiTokenModel.fromJSON({
    owner: "USER",
    ownerName: null,
  });

  expect(token).toMatchObject({
    createdAt: "",
    expiresAt: null,
    id: "",
    lastUsedAt: null,
    name: "",
    owner: "USER",
    ownerId: "",
    ownerName: null,
    prefix: "",
  });
});

it("SHOULD map the list AND the created response with its raw token", () => {
  expect(ApiTokenModel.listFromJSON({ items: [payload] })).toHaveLength(1);
  expect(ApiTokenModel.listFromJSON({})).toEqual([]);
  expect(
    ApiTokenModel.createdFromJSON({ item: payload, token: "lpt_secret" }),
  ).toMatchObject({ item: { id: "token-1" }, token: "lpt_secret" });
});
