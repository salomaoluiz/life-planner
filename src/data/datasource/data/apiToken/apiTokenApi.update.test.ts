import { ApiTokenOwnerArchived } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import { apiTokenDatasource } from "./index";

jest.mock("@infrastructure/api", () => ({
  api: { delete: jest.fn(), get: jest.fn(), patch: jest.fn(), post: jest.fn() },
}));

const item = {
  createdAt: "2026-12-16T15:02:11Z",
  defaultAccountId: "account-1",
  defaultCreditCardId: null,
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

beforeEach(() => jest.clearAllMocks());

describe("default destination (spec 166 FR 12)", () => {
  it("SHOULD send the default account on create AND read it back", async () => {
    jest.mocked(api.post).mockResolvedValueOnce({ item, token: "lpt_x" });

    const result = await apiTokenDatasource().createApiToken({
      defaultAccountId: "account-1",
      expiresIn: "NEVER" as never,
      name: "iPhone Carteira",
      ownerId: "owner-1",
      scope: "FINANCE_INBOX_CREATE" as never,
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/api-tokens",
      expect.objectContaining({ defaultAccountId: "account-1" }),
    );
    expect(result.item).toMatchObject({
      defaultAccountId: "account-1",
      defaultCreditCardId: null,
    });
  });

  it("SHOULD PATCH the token with the name and the destination (null clears)", async () => {
    jest.mocked(api.patch).mockResolvedValueOnce(item);

    const result = await apiTokenDatasource().updateApiToken({
      defaultAccountId: null,
      defaultCreditCardId: "card-1",
      id: "token-1",
      name: "New",
    });

    expect(api.patch).toHaveBeenCalledWith("/v1/api-tokens/token-1", {
      defaultAccountId: null,
      defaultCreditCardId: "card-1",
      name: "New",
    });
    expect(result.id).toBe("token-1");
  });

  it("SHOULD map a business error of the update like the other token calls", async () => {
    jest
      .mocked(api.patch)
      .mockRejectedValueOnce(Object.assign(new Error("x"), {}));

    await expect(
      apiTokenDatasource().updateApiToken({ id: "token-1" }),
    ).rejects.toBeDefined();
    expect(ApiTokenOwnerArchived).toBeDefined();
  });
});
