import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { CreatedApiTokenEntity } from "@domain/entities/apiToken/ApiTokenEntity";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { CreateApiTokenRepositoryParams } from "@domain/repositories/apiToken";

export type CreateApiTokenUseCaseParams = CreateApiTokenRepositoryParams;

// Spec 165 FR 18-19/22: creates a token and returns its raw value once (422 TOKEN_LIMIT / OWNER_ARCHIVED).
function createApiTokenUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateApiTokenUseCaseParams,
  CreatedApiTokenEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.apiTokenRepository.createApiToken(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "apiToken.createApiTokenUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "apiToken.create_api_token_use_case",
  };
}

export default createApiTokenUseCase;
