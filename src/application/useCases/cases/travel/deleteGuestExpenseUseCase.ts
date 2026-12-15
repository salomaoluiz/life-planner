import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

// Spec 159: deletes an expense paid by a guest.
function deleteGuestExpenseUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<string, void> {
  return {
    execute: async (params: string) => {
      try {
        return await repositories.travelRepository.deleteGuestExpense(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.deleteGuestExpenseUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.delete_guest_expense_use_case",
  };
}

export default deleteGuestExpenseUseCase;
