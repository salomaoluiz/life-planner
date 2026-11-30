import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";
import Repositories from "@domain/repositories";

export interface GetDescriptionDictionaryUseCaseParams {
  // false: only what is stored on the device (no network); true: revalidate with the stored ETag.
  revalidate: boolean;
  userId: string;
}

function getDescriptionDictionaryUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  GetDescriptionDictionaryUseCaseParams,
  DescriptionDictionaryEntity | undefined
> {
  return {
    execute: async (params) => {
      try {
        const repository =
          repositories.financialRepository.descriptionDictionary;

        return params.revalidate
          ? await repository.revalidate(params.userId)
          : repository.load(params.userId);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.getDescriptionDictionaryUseCase",
          });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "financial.get_description_dictionary_use_case",
  };
}

export default getDescriptionDictionaryUseCase;
