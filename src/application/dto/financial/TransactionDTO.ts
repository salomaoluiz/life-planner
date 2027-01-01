import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { RecurrenceFrequency } from "@domain/entities/financial/RecurrenceEntity";
import { SplitRefEntity } from "@domain/entities/financial/SplitEntity";
import { TagRefEntity } from "@domain/entities/financial/TagEntity";
import TransactionEntity, {
  EarlyPaymentRefEntity,
  FinancingRefEntity,
  LocalAmountEntity,
  RoutineRefEntity,
  RoutineTaskRefEntity,
  TripRefEntity,
} from "@domain/entities/financial/TransactionEntity";
import { TransferRefEntity } from "@domain/entities/financial/TransferEntity";

export interface ITransactionDTO {
  accountId?: string;
  accountName?: string;
  category: string;
  categoryId: string;
  categoryName?: string;
  creditCardId?: string;
  currency?: CurrencyCode;
  date: string;
  description: string;
  descriptionInherited?: boolean;
  earlyPayment?: EarlyPaymentRefEntity;
  estimated?: boolean;
  excludeFromTotals?: boolean;
  externalLock?: string;
  financing?: FinancingRefEntity;
  financingId?: string;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  installmentPlanId?: string;
  // Spec 115 FR 22: the asset of a projected income that comes from an investment series.
  investmentAssetId?: string;
  invoiceMonth?: string;
  // Front-only: a projected occurrence of a series (spec 034), not a stored row.
  isProjected?: boolean;
  local?: LocalAmountEntity;
  notes?: string;
  occurrenceCount?: number;
  occurrenceNumber?: number;
  owner: string;
  ownerId: string;
  paid?: boolean;
  projected?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceId?: string;
  routine?: RoutineRefEntity;
  routineId?: string;
  routineManaged?: boolean;
  routineTask?: RoutineTaskRefEntity;
  routineTaskId?: string;
  split?: SplitRefEntity;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags?: TagRefEntity[];
  transfer?: TransferRefEntity;
  // Spec 098: the name of the other account of a transfer row (the one it was sent to / came from).
  transferCounterpartName?: string;
  transferId?: string;
  trip?: TripRefEntity;
  tripId?: string;
  type: string;
  value: string;
}

class TransactionDTO {
  accountId?: string;
  accountName?: string;
  category: string;
  categoryId: string;
  categoryName?: string;
  creditCardId?: string;
  currency: CurrencyCode;
  date: string;
  description: string;
  descriptionInherited: boolean;
  earlyPayment?: EarlyPaymentRefEntity;
  estimated: boolean;
  excludeFromTotals: boolean;
  externalLock?: string;
  financing?: FinancingRefEntity;
  financingId?: string;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  installmentPlanId?: string;
  // Spec 115 FR 22: the asset of a projected income that comes from an investment series.
  investmentAssetId?: string;
  invoiceMonth?: string;
  isProjected: boolean;
  local?: LocalAmountEntity;
  notes?: string;
  occurrenceCount?: number;
  occurrenceNumber?: number;
  owner: string;
  ownerId: string;
  paid: boolean;
  projected: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceId?: string;
  routine?: RoutineRefEntity;
  routineId?: string;
  routineManaged?: boolean;
  routineTask?: RoutineTaskRefEntity;
  routineTaskId?: string;
  split?: SplitRefEntity;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags: TagRefEntity[];
  transfer?: TransferRefEntity;
  transferCounterpartName?: string;
  transferId?: string;
  trip?: TripRefEntity;
  tripId?: string;
  type: string;
  value: string;

  constructor(params: ITransactionDTO) {
    this.accountId = params.accountId;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.date = params.date;
    this.category = params.category;
    this.categoryId = params.categoryId;
    this.creditCardId = params.creditCardId;
    this.installmentCount = params.installmentCount;
    this.installmentNumber = params.installmentNumber;
    this.installmentPlanId = params.installmentPlanId;
    this.invoiceMonth = params.invoiceMonth;
    this.isProjected = params.isProjected ?? false;
    this.occurrenceCount = params.occurrenceCount;
    this.occurrenceNumber = params.occurrenceNumber;
    this.recurrenceFrequency = params.recurrenceFrequency;
    this.recurrenceId = params.recurrenceId;
    this.categoryName = params.categoryName;
    this.accountName = params.accountName;
    this.description = params.description;
    this.descriptionInherited = params.descriptionInherited ?? false;
    this.notes = params.notes;
    this.earlyPayment = params.earlyPayment;
    this.id = params.id;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.paid = params.paid ?? true;
    this.projected = params.projected ?? false;
    this.excludeFromTotals = params.excludeFromTotals ?? false;
    this.externalLock = params.externalLock;
    this.investmentAssetId = params.investmentAssetId;
    this.split = params.split;
    this.splitId = params.splitId;
    this.splitPosition = params.splitPosition;
    this.systemKey = params.systemKey;
    this.tags = params.tags ?? [];
    this.transfer = params.transfer;
    this.transferCounterpartName = params.transferCounterpartName;
    this.transferId = params.transferId;
    this.estimated = params.estimated ?? false;
    this.local = params.local;
    this.financing = params.financing;
    this.financingId = params.financingId;
    this.routine = params.routine;
    this.routineId = params.routineId;
    this.routineManaged = params.routineManaged;
    this.routineTask = params.routineTask;
    this.routineTaskId = params.routineTaskId;
    this.trip = params.trip;
    this.tripId = params.tripId;
    this.type = params.type;
    this.value = params.value;
  }

  static fromEntity(
    entity: TransactionEntity,
    categoryName?: string,
    accountName?: string,
    accounts?: { id: string; name: string }[],
  ) {
    return new TransactionDTO({
      accountId: entity.accountId,
      accountName: accountName,
      category: entity.category,
      categoryId: entity.categoryId,
      categoryName: categoryName,
      creditCardId: entity.creditCardId,
      currency: entity.currency,
      date: entity.date,
      description: entity.description,
      descriptionInherited: entity.descriptionInherited,
      earlyPayment: entity.earlyPayment,
      estimated: entity.estimated,
      excludeFromTotals: entity.excludeFromTotals,
      externalLock: entity.externalLock,
      financing: entity.financing,
      financingId: entity.financingId,
      id: entity.id,
      installmentCount: entity.installmentCount,
      installmentNumber: entity.installmentNumber,
      installmentPlanId: entity.installmentPlanId,
      invoiceMonth: entity.invoiceMonth,
      local: entity.local,
      notes: entity.notes,
      occurrenceCount: entity.occurrenceCount,
      occurrenceNumber: entity.occurrenceNumber,
      owner: entity.owner,
      ownerId: entity.ownerId,
      paid: entity.paid,
      projected: entity.projected,
      recurrenceFrequency: entity.recurrenceFrequency,
      recurrenceId: entity.recurrenceId,
      routine: entity.routine,
      routineId: entity.routineId,
      routineManaged: entity.routineManaged,
      routineTask: entity.routineTask,
      routineTaskId: entity.routineTaskId,
      split: entity.split,
      splitId: entity.splitId,
      splitPosition: entity.splitPosition,
      systemKey: entity.systemKey,
      tags: entity.tags,
      transfer: entity.transfer,
      transferCounterpartName: transferCounterpartName(entity, accounts),
      transferId: entity.transferId,
      trip: entity.trip,
      tripId: entity.tripId,
      type: entity.type,
      value: entity.value,
    });
  }
}

// Spec 098: the other account of a transfer row, by name: the destination of the out row, the origin of the in row.
function transferCounterpartName(
  entity: TransactionEntity,
  accounts?: { id: string; name: string }[],
) {
  const transfer = entity.transfer;

  if (!transfer || !accounts || transfer.counterpartHidden) {
    return undefined;
  }
  let counterpartId: string | undefined;

  if (entity.systemKey === "TRANSFER_OUT") {
    counterpartId = transfer.toAccountId;
  } else if (entity.systemKey === "TRANSFER_IN") {
    counterpartId = transfer.fromAccountId;
  }

  return accounts.find((account) => account.id === counterpartId)?.name;
}

export default TransactionDTO;
