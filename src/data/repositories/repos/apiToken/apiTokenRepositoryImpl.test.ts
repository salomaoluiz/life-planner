import { datasourcesMocks } from "@data/datasource/mocks/index.mocks";

import apiTokenRepositoryImpl from "./apiTokenRepositoryImpl";

const datasource = jest.mocked(datasourcesMocks.apiTokenDatasource);
const repository = apiTokenRepositoryImpl(datasourcesMocks);

beforeEach(() => jest.clearAllMocks());

it("SHOULD forward list, create AND revoke to the datasource", async () => {
  const token = { id: "token-1" };
  const created = { item: token, token: "lpt_secret" };
  datasource.getApiTokens.mockResolvedValueOnce([token] as never);
  datasource.createApiToken.mockResolvedValueOnce(created as never);
  datasource.revokeApiToken.mockResolvedValueOnce(undefined);

  const params = {
    expiresIn: "NEVER" as never,
    name: "iPhone",
    ownerId: "owner-1",
    scope: "FINANCE_INBOX_CREATE" as never,
  };

  expect(await repository.getApiTokens()).toEqual([token]);
  expect(await repository.createApiToken(params)).toEqual(created);
  await repository.revokeApiToken("token-1");

  expect(datasource.getApiTokens).toHaveBeenCalledWith();
  expect(datasource.createApiToken).toHaveBeenCalledWith(params);
  expect(datasource.revokeApiToken).toHaveBeenCalledWith("token-1");
});
