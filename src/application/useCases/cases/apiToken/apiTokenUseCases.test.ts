import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import ApiTokenEntity, {
  ApiTokenExpiryIn,
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { BusinessError } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import createApiTokenUseCase from "./createApiTokenUseCase";
import getApiTokensUseCase from "./getApiTokensUseCase";
import revokeApiTokenUseCase from "./revokeApiTokenUseCase";

const repository = repositoriesMocks.apiTokenRepository;

const token = new ApiTokenEntity({
  createdAt: "2026-12-16T15:02:11Z",
  expiresAt: null,
  id: "token-1",
  lastUsedAt: null,
  name: "iPhone Carteira",
  owner: OwnerType.USER,
  ownerId: "owner-1",
  ownerName: "Test User",
  prefix: "9fQx",
  scope: ApiTokenScope.FINANCE_INBOX_CREATE,
  state: ApiTokenState.ACTIVE,
});

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the tokens", async () => {
  jest.mocked(repository.getApiTokens).mockResolvedValueOnce([token]);

  const result = await getApiTokensUseCase(repositoriesMocks).execute();

  expect(repository.getApiTokens).toHaveBeenCalledWith();
  expect(result).toEqual([token]);
});

it("SHOULD create a token AND return the raw value once", async () => {
  const params = {
    expiresIn: ApiTokenExpiryIn.DAYS_90,
    name: "iPhone Carteira",
    ownerId: "owner-1",
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
  };

  jest
    .mocked(repository.createApiToken)
    .mockResolvedValueOnce({ item: token, token: "lpt_secret" });

  const result = await createApiTokenUseCase(repositoriesMocks).execute(params);

  expect(repository.createApiToken).toHaveBeenCalledWith(params);
  expect(result).toEqual({ item: token, token: "lpt_secret" });
});

it("SHOULD revoke a token by id", async () => {
  jest.mocked(repository.revokeApiToken).mockResolvedValueOnce(undefined);

  await revokeApiTokenUseCase(repositoriesMocks).execute({ id: "token-1" });

  expect(repository.revokeApiToken).toHaveBeenCalledWith("token-1");
});

it.each([
  [
    "list",
    async () => await getApiTokensUseCase(repositoriesMocks).execute(),
    () => jest.mocked(repository.getApiTokens),
    "apiToken.getApiTokensUseCase",
  ],
  [
    "create",
    async () =>
      await createApiTokenUseCase(repositoriesMocks).execute({
        expiresIn: ApiTokenExpiryIn.NEVER,
        name: "x",
        ownerId: "o",
        scope: ApiTokenScope.FINANCE_INBOX_CREATE,
      }),
    () => jest.mocked(repository.createApiToken),
    "apiToken.createApiTokenUseCase",
  ],
  [
    "revoke",
    async () =>
      await revokeApiTokenUseCase(repositoriesMocks).execute({ id: "t1" }),
    () => jest.mocked(repository.revokeApiToken),
    "apiToken.revokeApiTokenUseCase",
  ],
])(
  "SHOULD add the %s use case to a business error AND rethrow it",
  async (_name, run, spy, context) => {
    spy().mockRejectedValueOnce(new BusinessError());

    const error = await run().catch((err: unknown) => err);

    expect(error).toBeInstanceOf(BusinessError);
    expect((error as BusinessError).context).toMatchObject({
      useCase: context,
    });
  },
);

it("SHOULD rethrow an unknown error untouched AND expose unique names", async () => {
  const plain = new Error("boom");
  jest.mocked(repository.getApiTokens).mockRejectedValueOnce(plain);

  await expect(getApiTokensUseCase(repositoriesMocks).execute()).rejects.toBe(
    plain,
  );
  expect(getApiTokensUseCase(repositoriesMocks).uniqueName).toBe(
    "apiToken.get_api_tokens_use_case",
  );
  expect(createApiTokenUseCase(repositoriesMocks).uniqueName).toBe(
    "apiToken.create_api_token_use_case",
  );
  expect(revokeApiTokenUseCase(repositoriesMocks).uniqueName).toBe(
    "apiToken.revoke_api_token_use_case",
  );
});
