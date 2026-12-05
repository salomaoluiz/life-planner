import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { BudgetSuggestions } from "@domain/entities/travel/TripBudgetEntities";
import Repositories from "@domain/repositories";

// Spec 146 FR 13: the categories a budget can start from.
function getBudgetSuggestionsUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, BudgetSuggestions> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.getBudgetSuggestions(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.getBudgetSuggestionsUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.get_budget_suggestions_use_case",
  };
}

export default getBudgetSuggestionsUseCase;
