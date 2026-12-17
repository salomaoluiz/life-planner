import {
  ApiTokenExpiryIn,
  ApiTokenScope,
} from "@domain/entities/apiToken/ApiTokenEntity";
import {
  ApiBusinessError,
  ApiTokenLimit,
  ApiTokenOwnerArchived,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
} from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import { apiTokenDatasource } from "./index";

jest.mock("@infrastructure/api", () => ({
  api: { delete: jest.fn(), get: jest.fn(), post: jest.fn() },
}));

const item = {
  createdAt: "2026-12-16T15:02:11Z",
  expiresAt: null,
  id: "token-1",
  lastUsedAt: null,
  name: "iPhone Carteira",
  owner: "USER",
  ownerId: "owner-1",
  ownerName: "Test User",
  prefix: "9fQx",
  scope: "FINANCE_INBOX_CREATE",
  state: "ACTIVE",
};

const datasource = apiTokenDatasource();
const get = jest.mocked(api.get);
const post = jest.mocked(api.post);
const del = jest.mocked(api.delete);

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the tokens", async () => {
  get.mockResolvedValueOnce({ items: [item] });

  const result = await datasource.getApiTokens();

  expect(get).toHaveBeenCalledWith("/v1/api-tokens");
  expect(result).toHaveLength(1);
  expect(result[0]).toMatchObject({ id: "token-1", owner: "USER" });
});

it("SHOULD create a token with its body AND return the raw value once", async () => {
  post.mockResolvedValueOnce({ item, token: "lpt_secret" });

  const result = await datasource.createApiToken({
    expiresIn: ApiTokenExpiryIn.DAYS_90,
    name: "iPhone Carteira",
    ownerId: "family-1",
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
  });

  expect(post).toHaveBeenCalledWith("/v1/api-tokens", {
    expiresIn: "DAYS_90",
    name: "iPhone Carteira",
    ownerId: "family-1",
    scope: "FINANCE_INBOX_CREATE",
  });
  expect(result.token).toBe("lpt_secret");
  expect(result.item.id).toBe("token-1");
});

it("SHOULD map 422 TOKEN_LIMIT AND OWNER_ARCHIVED, plus 403 AND 404", async () => {
  const params = {
    expiresIn: ApiTokenExpiryIn.NEVER,
    name: "iPhone",
    ownerId: "family-1",
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
  };

  post.mockRejectedValueOnce(
    new ApiBusinessError("Limit", 422, {}, { code: "TOKEN_LIMIT" }),
  );
  await expect(datasource.createApiToken(params)).rejects.toBeInstanceOf(
    ApiTokenLimit,
  );

  post.mockRejectedValueOnce(
    new ApiBusinessError(
      "Family is archived",
      422,
      {},
      { code: "OWNER_ARCHIVED" },
    ),
  );
  await expect(datasource.createApiToken(params)).rejects.toBeInstanceOf(
    ApiTokenOwnerArchived,
  );

  post.mockRejectedValueOnce(new ApiBusinessError("Owner not accessible", 403));
  await expect(datasource.createApiToken(params)).rejects.toBeInstanceOf(
    FinancialOwnerNotAllowed,
  );

  del.mockRejectedValueOnce(new ApiBusinessError("Not found", 404));
  await expect(datasource.revokeApiToken("token-1")).rejects.toBeInstanceOf(
    FinancialNotFound,
  );
});

it("SHOULD revoke a token", async () => {
  del.mockResolvedValueOnce(undefined);

  await datasource.revokeApiToken("token-1");

  expect(del).toHaveBeenCalledWith("/v1/api-tokens/token-1");
});
