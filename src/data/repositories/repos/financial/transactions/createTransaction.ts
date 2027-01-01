import { Datasources } from "@data/datasource";
import TransactionEntity, {
  TransactionType,
} from "@domain/entities/financial/TransactionEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { FinancialTransactionRepository } from "@domain/repositories/financial";
import cache, { CacheStringKeys } from "@infrastructure/cache";

import { toSplitRefEntity } from "../splits/splitRef";

export type Params = Parameters<
  FinancialTransactionRepository["createTransaction"]
>[0];

async function createTransaction(params: Params, datasources: Datasources) {
  const transaction =
    await datasources.financialTransactionDatasource.createTransaction({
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
      owner: params.owner,
      ownerId: params.ownerId,
      paid: params.paid,
      projected: params.projected,
      tags: params.tags,
      tripBookingId: params.tripBookingId,
      tripId: params.tripId,
      type: params.type,
      value: params.value,
    });

  cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_TRANSACTION_DATA);
  // Every transaction write moves an account balance.
  cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);
  // Writes create tags and move the usage counts.
  cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_TAG_DATA);

  return new TransactionEntity({
    accountId: transaction.accountId,
    category: transaction.category,
    categoryId: transaction.categoryId,
    creditCardId: transaction.creditCardId,
    currency: transaction.currency,
    date: transaction.date,
    description: transaction.description,
    descriptionInherited: transaction.descriptionInherited,
    earlyPayment: transaction.earlyPayment,
    excludeFromTotals: transaction.excludeFromTotals,
    externalLock: transaction.externalLock,
    id: transaction.id,
    installmentCount: transaction.installmentCount,
    installmentNumber: transaction.installmentNumber,
    installmentPlanId: transaction.installmentPlanId,
    invoiceMonth: transaction.invoiceMonth,
    notes: transaction.notes ?? undefined,
    occurrenceCount: transaction.occurrenceCount,
    occurrenceNumber: transaction.occurrenceNumber,
    owner: OwnerType[transaction.owner],
    ownerId: transaction.ownerId,
    paid: transaction.paid,
    projected: transaction.projected,
    recurrenceFrequency: transaction.recurrenceFrequency,
    recurrenceId: transaction.recurrenceId,
    routine: transaction.routine,
    routineId: transaction.routineId,
    routineManaged: transaction.routineManaged,
    routineTask: transaction.routineTask,
    routineTaskId: transaction.routineTaskId,
    split: toSplitRefEntity(transaction.split),
    splitId: transaction.splitId,
    splitPosition: transaction.splitPosition,
    systemKey: transaction.systemKey,
    tags: transaction.tags,
    transfer: transaction.transfer,
    transferId: transaction.transferId,
    trip: transaction.trip,
    tripId: transaction.tripId,
    type: TransactionType[transaction.type],
    value: transaction.value,
  });
}
export default createTransaction;
