import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface RevokeApiTokenUseCaseParams {
  id: string;
}

// Spec 165 FR 22: revoking stops the token at once (only the token's user can revoke it).
function revokeApiTokenUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<RevokeApiTokenUseCaseParams, void> {
  return {
    execute: async (params) => {
      try {
        await repositories.apiTokenRepository.revokeApiToken(params.id);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "apiToken.revokeApiTokenUseCase" });
        }

        throw error;
      }
    },
    uniqueName: "apiToken.revoke_api_token_use_case",
  };
}

export default revokeApiTokenUseCase;
