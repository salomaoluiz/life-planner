import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import ApiTokenEntity from "@domain/entities/apiToken/ApiTokenEntity";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";
import { UpdateApiTokenRepositoryParams } from "@domain/repositories/apiToken";

export type UpdateApiTokenUseCaseParams = UpdateApiTokenRepositoryParams;

// Spec 166 FR 12: renames a token and/or sets or clears its default account or card (422 DEFAULT_DESTINATION_INVALID).
function updateApiTokenUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateApiTokenUseCaseParams,
  ApiTokenEntity
> {
  return {
    execute: async (params) => {
      try {
        return await repositories.apiTokenRepository.updateApiToken(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "apiToken.updateApiTokenUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "apiToken.update_api_token_use_case",
  };
}

export default updateApiTokenUseCase;
