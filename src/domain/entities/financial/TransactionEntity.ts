import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import type { RecurrenceFrequency } from "./RecurrenceEntity";
import type { SplitRefEntity } from "./SplitEntity";
import type { TagRefEntity } from "./TagEntity";
import type { TransferRefEntity } from "./TransferEntity";

export enum TransactionType {
  EXPENSE = "EXPENSE",
  INCOME = "INCOME",
}

// The early payment (card row) an account debit row belongs to (spec 032 FR 35).
export interface EarlyPaymentRefEntity {
  creditCardId: string;
  id: string;
  // `YYYY-MM`
  invoiceMonth: string;
}

// Spec 167: what the chip of a payment row of a financing shows.
export interface FinancingRefEntity {
  color?: string;
  icon?: string;
  name: string;
}

// Spec 145: the amount typed in the trip currency and the rate used (the BRL `value` stays the account amount).
export interface LocalAmountEntity {
  fxRate: string;
  // Minor units of `originalCurrency` (cents; JPY and CLP have none).
  originalAmount: number;
  originalCurrency: string;
}

// Spec 187: what the chip of a row linked to a routine shows (the routine and its task, `lookups.routines`).
export interface RoutineRefEntity {
  color: string;
  icon: string;
  name: string;
}

export interface RoutineTaskRefEntity {
  name: string;
}

// Spec 144: what the chip of a row that belongs to a trip shows.
export interface TripRefEntity {
  color: string;
  icon: string;
  name: string;
}

// Key of the system category that marks a balance adjustment (spec 028).
export const BALANCE_ADJUSTMENT = "BALANCE_ADJUSTMENT";

interface ITransactionEntity {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  currency?: CurrencyCode;
  date: string;
  description: string;
  // Spec 119: true when the part stores the description of its split.
  descriptionInherited?: boolean;
  earlyPayment?: EarlyPaymentRefEntity;
  // Spec 145: the BRL value is an estimate until the real amount is confirmed.
  estimated?: boolean;
  excludeFromTotals?: boolean;
  // Spec 107: the module that managed the row (`INVESTMENT`); the row changes only through it.
  externalLock?: string;
  // Spec 144: the trip of the row and the chip data of `lookups.trips`.
  financing?: FinancingRefEntity;
  financingId?: string;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  installmentPlanId?: string;
  invoiceMonth?: string;
  local?: LocalAmountEntity;
  notes?: string;
  // Position in a recurring series, its total (absent without an end date), series id and frequency (spec 034).
  occurrenceCount?: number;
  occurrenceNumber?: number;
  owner: OwnerType;
  ownerId: string;
  // Account rows: stored status. Card rows: whether the invoice is paid (spec 033).
  paid?: boolean;
  projected?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceId?: string;
  routine?: RoutineRefEntity;
  routineId?: string;
  // Spec 188: the series of the row is driven by a routine task (series-wide edits go through the task).
  routineManaged?: boolean;
  routineTask?: RoutineTaskRefEntity;
  routineTaskId?: string;
  // Spec 119: the row is a part of a split; `split` is its lookup (absent when the API did not send it).
  split?: SplitRefEntity;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags?: TagRefEntity[];
  // Spec 098: the row belongs to a transfer; `transfer` is its lookup (absent when the API did not send it).
  transfer?: TransferRefEntity;
  transferId?: string;
  trip?: TripRefEntity;
  tripId?: string;
  type: TransactionType;
  value: string;
}

class TransactionEntity {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  currency: CurrencyCode;
  date: string;
  description: string;
  descriptionInherited: boolean;
  earlyPayment?: EarlyPaymentRefEntity;
  estimated: boolean;
  excludeFromTotals: boolean;
  // Spec 107: the module that managed the row (`INVESTMENT`); the row changes only through it.
  externalLock?: string;
  financing?: FinancingRefEntity;
  financingId?: string;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  installmentPlanId?: string;
  invoiceMonth?: string;
  local?: LocalAmountEntity;
  notes?: string;
  occurrenceCount?: number;
  occurrenceNumber?: number;
  owner: OwnerType;
  ownerId: string;
  paid: boolean;
  // Spec 096: a card purchase not charged yet.
  projected: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceId?: string;
  routine?: RoutineRefEntity;
  routineId?: string;
  // Spec 188: the series of the row is driven by a routine task (series-wide edits go through the task).
  routineManaged?: boolean;
  routineTask?: RoutineTaskRefEntity;
  routineTaskId?: string;
  split?: SplitRefEntity;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags: TagRefEntity[];
  transfer?: TransferRefEntity;
  transferId?: string;
  trip?: TripRefEntity;
  tripId?: string;
  type: TransactionType;
  value: string;

  constructor(params: ITransactionEntity) {
    this.accountId = params.accountId;
    this.category = params.category;
    this.categoryId = params.categoryId;
    this.creditCardId = params.creditCardId;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.installmentCount = params.installmentCount;
    this.installmentNumber = params.installmentNumber;
    this.installmentPlanId = params.installmentPlanId;
    this.invoiceMonth = params.invoiceMonth;
    this.date = params.date;
    this.id = params.id;
    this.occurrenceCount = params.occurrenceCount;
    this.occurrenceNumber = params.occurrenceNumber;
    this.owner = params.owner;
    this.description = params.description;
    this.descriptionInherited = params.descriptionInherited ?? false;
    this.notes = params.notes;
    this.earlyPayment = params.earlyPayment;
    this.ownerId = params.ownerId;
    this.paid = params.paid ?? true;
    this.projected = params.projected ?? false;
    this.recurrenceFrequency = params.recurrenceFrequency;
    this.recurrenceId = params.recurrenceId;
    this.excludeFromTotals = params.excludeFromTotals ?? false;
    this.externalLock = params.externalLock;
    this.split = params.split;
    this.splitId = params.splitId;
    this.splitPosition = params.splitPosition;
    this.systemKey = params.systemKey;
    this.tags = params.tags ?? [];
    this.transfer = params.transfer;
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
}

export default TransactionEntity;
