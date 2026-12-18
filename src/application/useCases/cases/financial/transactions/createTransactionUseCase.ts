import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { DefaultError, FieldInvalid } from "@domain/entities/errors";
import { TransactionType } from "@domain/entities/financial/TransactionEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import Repositories from "@domain/repositories";
import { LocalAmountInput } from "@domain/repositories/financial/financialTransactionRepository";

// Spec 061: the id lets the list tell the created row from its pending copy.
export interface CreatedTransaction {
  id: string;
}

export interface CreateTransactionUseCaseParams {
  // Exactly one of accountId / creditCardId (a card purchase has no account).
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  date: string;
  description: string;
  // Spec 165 FR 6: records this "To record" item in the same transaction (409 INBOX_ITEM_NOT_OPEN when not OPEN).
  inboxItemId?: string;
  // Spec 095: card purchases only; omitted = the invoice of the date.
  invoiceMonth?: string;
  // Spec 145: local-currency entry of a trip expense (needs `tripId`).
  local?: LocalAmountInput;
  notes?: null | string;
  owner: string;
  ownerId: string;
  paid?: boolean;
  // Spec 096: a card expense not charged yet.
  projected?: boolean;
  tags?: string[];
  // Spec 144: link the new row to a trip.
  tripId?: string;
  type: string;
  value: string;
}

function createTransactionUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  CreateTransactionUseCaseParams,
  CreatedTransaction
> {
  return {
    execute: async (params: CreateTransactionUseCaseParams) => {
      const owner = OwnerType[params.owner as keyof typeof OwnerType];
      const type = TransactionType[params.type as keyof typeof TransactionType];

      if (!owner) {
        throw new FieldInvalid({ owner });
      }

      if (!type) {
        throw new FieldInvalid({ type });
      }

      try {
        const created =
          await repositories.financialRepository.transaction.createTransaction({
            accountId: params.accountId,
            category: params.category,
            categoryId: params.categoryId,
            creditCardId: params.creditCardId,
            date: params.date,
            description: params.description,
            inboxItemId: params.inboxItemId,
            invoiceMonth: params.invoiceMonth,
            local: params.local,
            notes: params.notes,
            owner,
            ownerId: params.ownerId,
            paid: params.paid,
            projected: params.projected,
            tags: params.tags,
            tripId: params.tripId,
            type,
            value: params.value,
          });

        return { id: created.id };
      } catch (error) {
        if (error instanceof DefaultError) {
          error.addContext({
            useCase: "financial.createTransactionUseCase",
          });
          throw error;
        }

        throw error;
      }
    },
    uniqueName: "financial.create_transaction_use_case",
  };
}

export default createTransactionUseCase;
