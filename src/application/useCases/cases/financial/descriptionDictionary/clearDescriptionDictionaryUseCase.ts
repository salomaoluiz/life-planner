import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

export interface ClearDescriptionDictionaryUseCaseParams {
  userId: string;
}

function clearDescriptionDictionaryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  ClearDescriptionDictionaryUseCaseParams,
  void
> {
  return {
    execute: async (params) => {
      try {
        repositories.financialRepository.descriptionDictionary.clear(
          params.userId,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.clearDescriptionDictionaryUseCase",
          });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "financial.clear_description_dictionary_use_case",
  };
}

export default clearDescriptionDictionaryUseCase;
