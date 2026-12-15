import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GuestExpenseResult } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { UpdateGuestExpenseParams } from "@domain/repositories/travel";

// Spec 159: edits an expense paid by a guest.
function updateGuestExpenseUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  UpdateGuestExpenseParams,
  GuestExpenseResult
> {
  return {
    execute: async (params: UpdateGuestExpenseParams) => {
      try {
        return await repositories.travelRepository.updateGuestExpense(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.updateGuestExpenseUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.update_guest_expense_use_case",
  };
}

export default updateGuestExpenseUseCase;
