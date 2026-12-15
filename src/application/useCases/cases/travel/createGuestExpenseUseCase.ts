import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError } from "@domain/entities/errors";
import { GuestExpenseResult } from "@domain/entities/travel/TripSplitEntities";
import Repositories from "@domain/repositories";
import { CreateGuestExpenseParams } from "@domain/repositories/travel";

// Spec 159: an expense paid by a guest (never a finance row).
function createGuestExpenseUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateGuestExpenseParams,
  GuestExpenseResult
> {
  return {
    execute: async (params: CreateGuestExpenseParams) => {
      try {
        return await repositories.travelRepository.createGuestExpense(params);
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({ useCase: "travel.createGuestExpenseUseCase" });
          throw error;
        }
        throw error;
      }
    },
    uniqueName: "travel.create_guest_expense_use_case",
  };
}

export default createGuestExpenseUseCase;
