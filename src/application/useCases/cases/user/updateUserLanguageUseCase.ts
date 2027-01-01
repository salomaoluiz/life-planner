import UserDTO from "@application/dto/user/UserDTO";
import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { Language } from "@domain/entities/configs/languages";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface UpdateUserLanguageUseCaseParams {
  language: Language;
}

// Fix 14: saves the language chosen by the user on the API (PATCH /v1/user/me).
function updateUserLanguageUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<UpdateUserLanguageUseCaseParams, UserDTO> {
  return {
    execute: async (params: UpdateUserLanguageUseCaseParams) => {
      try {
        const user = await repositories.userRepository.updateLanguage(
          params.language,
        );

        return UserDTO.fromEntity(user);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "updateUserLanguageUseCase" });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "user.update_user_language_use_case",
  };
}

export default updateUserLanguageUseCase;
