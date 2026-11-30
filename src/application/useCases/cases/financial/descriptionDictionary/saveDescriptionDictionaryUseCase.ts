import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";
import Repositories from "@domain/repositories";

export interface SaveDescriptionDictionaryUseCaseParams {
  dictionary: DescriptionDictionaryEntity;
  userId: string;
}

function saveDescriptionDictionaryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SaveDescriptionDictionaryUseCaseParams,
  void
> {
  return {
    execute: async (params) => {
      try {
        repositories.financialRepository.descriptionDictionary.save(
          params.userId,
          params.dictionary,
        );
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.saveDescriptionDictionaryUseCase",
          });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "financial.save_description_dictionary_use_case",
  };
}

export default saveDescriptionDictionaryUseCase;
