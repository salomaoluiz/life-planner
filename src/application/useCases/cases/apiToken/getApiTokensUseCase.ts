import { IUseCaseFactoryWithoutParamResponse } from "@application/useCases/types";
import ApiTokenEntity from "@domain/entities/apiToken/ApiTokenEntity";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 165 FR 22: the caller's API tokens with their state (never the token value).
function getApiTokensUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithoutParamResponse<ApiTokenEntity[]> {
  return {
    execute: async () => {
      try {
        return await repositories.apiTokenRepository.getApiTokens();
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "apiToken.getApiTokensUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "apiToken.get_api_tokens_use_case",
  };
}

export default getApiTokensUseCase;
