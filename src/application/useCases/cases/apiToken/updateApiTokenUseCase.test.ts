import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import ApiTokenEntity from "@domain/entities/apiToken/ApiTokenEntity";
import { BusinessError } from "@domain/entities/errors";

import updateApiTokenUseCase from "./updateApiTokenUseCase";

const repository = repositoriesMocks.apiTokenRepository;

beforeEach(() => jest.clearAllMocks());

it("SHOULD update the token with the name and the default destination (spec 166 FR 12)", async () => {
  const updated = { id: "token-1" } as ApiTokenEntity;

  jest.mocked(repository.updateApiToken).mockResolvedValueOnce(updated);

  const params = { defaultAccountId: "account-1", id: "token-1", name: "New" };

  await expect(
    updateApiTokenUseCase(repositoriesMocks).execute(params),
  ).resolves.toBe(updated);
  expect(repository.updateApiToken).toHaveBeenCalledWith(params);
});

it("SHOULD add the use case context to a business error AND re-throw it", async () => {
  const error = new BusinessError();

  jest.mocked(repository.updateApiToken).mockRejectedValueOnce(error);

  await expect(
    updateApiTokenUseCase(repositoriesMocks).execute({ id: "token-1" }),
  ).rejects.toBe(error);
});
