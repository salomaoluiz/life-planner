import {
  CurrencyCode,
  DEFAULT_CURRENCY,
  toCurrencyCode,
} from "@domain/entities/financial/Currency";
import { RecurrenceFrequency } from "@domain/entities/financial/RecurrenceEntity";
import { LocalAmountEntity } from "@domain/entities/financial/TransactionEntity";

import { calendarDateToIso, isoToCalendarDate } from "./calendarDate";
import { centsToDecimalString, signedDecimalStringToCents } from "./money";
import { TagRefModel, tagRefsFromJSON } from "./TagModel";

export type { RecurrenceFrequency };

export interface EarlyPaymentRefModel {
  creditCardId: string;
  id: string;
  invoiceMonth: string;
}

export type OwnerType = "FAMILY" | "USER";

// Spec 119: the split a part row belongs to (amounts are decimal text); `matched*` follow the list filters.
export interface SplitRefModel {
  description: string;
  matchedCount: number;
  matchedTotal: string;
  notes?: string;
  occurrenceNumber?: number;
  paid?: boolean;
  partCount: number;
  recurrenceId?: string;
  // Spec 120 FR 40: the stock purchase that owns the split (read-only in finance).
  stockPurchaseId?: string;
  total: string;
  type: TransactionType;
}

export interface TransactionLookups {
  categories: Record<
    string,
    { excludeFromTotals?: boolean; name?: string; systemKey?: string }
  >;
  // Spec 167: only present when a row pays a financing the caller reads.
  financings?: Record<string, { color?: string; icon?: string; name: string }>;
  // Spec 187: only present when a row is linked to a routine the caller reads.
  routines?: Record<
    string,
    { color: string; icon: string; id?: string; name: string }
  >;
  routineTasks?: Record<string, { id?: string; name: string }>;
  // Spec 119: only present when a row of the response is a part of a split (amounts in cents).
  splits?: Record<string, Record<string, unknown>>;
  tags: Record<string, { name: string }>;
  // Spec 098: only present when a row of the response belongs to a transfer (amounts in cents).
  transfers?: Record<string, Record<string, unknown>>;
  // Spec 144: only present when a row belongs to a trip the caller reads.
  trips?: Record<string, { color: string; icon: string; name: string }>;
}

export type TransactionType = "EXPENSE" | "INCOME";

// `{ item, lookups }`: the response of by id, create and update.
export interface TransactionWithLookups {
  item: Record<string, unknown>;
  lookups: TransactionLookups;
}

// Spec 079: the entities a lean transaction response references, once each, by id.
// Spec 098: a transfer a row belongs to; the amounts are decimal text, `counterpartHidden` marks the side the caller cannot read.
export interface TransferRefModel {
  amountIn?: string;
  amountOut?: string;
  counterpartHidden: boolean;
  currencyIn: CurrencyCode;
  currencyOut: CurrencyCode;
  dateIn: string;
  dateOut: string;
  feeTransactionId?: string;
  fromAccountId?: string;
  recurrenceId?: string;
  toAccountId?: string;
}

interface ITransactionModel {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  currency?: CurrencyCode;
  date: string;
  description: string;
  descriptionInherited?: boolean;
  earlyPayment?: EarlyPaymentRefModel;
  estimated?: boolean;
  excludeFromTotals?: boolean;
  externalLock?: string;
  financing?: { color?: string; icon?: string; name: string };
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
  paid?: boolean;
  projected?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceId?: string;
  routine?: { color: string; icon: string; name: string };
  routineId?: string;
  routineManaged?: boolean;
  routineTask?: { name: string };
  routineTaskId?: string;
  split?: SplitRefModel;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags?: TagRefModel[];
  transfer?: TransferRefModel;
  transferId?: string;
  trip?: { color: string; icon: string; name: string };
  tripId?: string;
  type: TransactionType;
  value: string;
}

class TransactionModel implements ITransactionModel {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  currency: CurrencyCode;
  date: string;
  description: string;
  descriptionInherited: boolean;
  earlyPayment?: EarlyPaymentRefModel;
  estimated: boolean;
  excludeFromTotals: boolean;
  externalLock?: string;
  financing?: { color?: string; icon?: string; name: string };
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
  routine?: { color: string; icon: string; name: string };
  routineId?: string;
  routineManaged?: boolean;
  routineTask?: { name: string };
  routineTaskId?: string;
  split?: SplitRefModel;
  splitId?: string;
  splitPosition?: number;
  systemKey?: string;
  tags: TagRefModel[];
  transfer?: TransferRefModel;
  transferId?: string;
  trip?: { color: string; icon: string; name: string };
  tripId?: string;
  type: TransactionType;
  value: string;

  constructor(params: ITransactionModel) {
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
    this.description = params.description;
    this.descriptionInherited = params.descriptionInherited ?? false;
    this.notes = params.notes;
    this.earlyPayment = params.earlyPayment;
    this.occurrenceCount = params.occurrenceCount;
    this.occurrenceNumber = params.occurrenceNumber;
    this.owner = params.owner;
    this.id = params.id;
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

  static fromJSON(data: Record<string, unknown>): TransactionModel {
    const category = data.category as
      | undefined
      | {
          excludeFromTotals?: boolean;
          name?: string;
          systemKey?: null | string;
        };

    return new TransactionModel({
      accountId: (data.accountId as null | string) ?? undefined,
      category: category?.name ?? "",
      categoryId: data.categoryId as string,
      creditCardId: (data.creditCardId as null | string) ?? undefined,
      currency: toCurrencyCode(data.currency),
      date: calendarDateToIso(data.date as string),
      description: data.description as string,
      descriptionInherited: data.descriptionInherited === true,
      earlyPayment:
        (data.earlyPayment as EarlyPaymentRefModel | null) ?? undefined,
      estimated: data.estimated === true,
      excludeFromTotals: category?.excludeFromTotals === true,
      externalLock: (data.externalLock as null | string) ?? undefined,
      financing: (data.financing as TransactionModel["financing"]) ?? undefined,
      financingId: (data.financingId as null | string) ?? undefined,
      id: data.id as string,
      installmentCount: (data.installmentCount as null | number) ?? undefined,
      installmentNumber: (data.installmentNumber as null | number) ?? undefined,
      installmentPlanId: (data.installmentPlanId as null | string) ?? undefined,
      invoiceMonth: (data.invoiceMonth as null | string) ?? undefined,
      local: toLocalAmount(data.local),
      notes: (data.notes as null | string) ?? undefined,
      occurrenceCount: (data.occurrenceCount as null | number) ?? undefined,
      occurrenceNumber: (data.occurrenceNumber as null | number) ?? undefined,
      owner: data.owner as OwnerType,
      ownerId: data.ownerId as string,
      // An API without spec 033 sends no status: every row then counts as paid.
      paid: (data.paid as boolean | undefined) ?? true,
      projected: data.projected === true,
      recurrenceFrequency:
        (data.recurrenceFrequency as null | RecurrenceFrequency) ?? undefined,
      recurrenceId: (data.recurrenceId as null | string) ?? undefined,
      routine: (data.routine as TransactionModel["routine"]) ?? undefined,
      routineId: (data.routineId as null | string) ?? undefined,
      routineManaged: data.routineManaged === true ? true : undefined,
      routineTask:
        (data.routineTask as TransactionModel["routineTask"]) ?? undefined,
      routineTaskId: (data.routineTaskId as null | string) ?? undefined,
      split: (data.split as SplitRefModel | undefined) ?? undefined,
      splitId: (data.splitId as null | string) ?? undefined,
      splitPosition: (data.splitPosition as null | number) ?? undefined,
      systemKey: category?.systemKey ?? undefined,
      tags: tagRefsFromJSON(data.tags),
      transfer: (data.transfer as TransferRefModel | undefined) ?? undefined,
      transferId: (data.transferId as null | string) ?? undefined,
      trip: (data.trip as TransactionModel["trip"]) ?? undefined,
      tripId: (data.tripId as null | string) ?? undefined,
      type: data.type as TransactionType,
      value: centsToDecimalString(Number(data.value)),
    });
  }

  // Spec 079: a lean item (ids only, absent fields) joined with the response `lookups`. It rebuilds the nested
  // shape `fromJSON` and the repository cache read, so nothing downstream changes.
  static fromLeanJSON(
    item: Record<string, unknown>,
    lookups: Partial<TransactionLookups>,
  ): TransactionModel {
    const category = lookups.categories?.[item.categoryId as string];
    const tagIds = (item.tagIds as string[] | undefined) ?? [];

    return TransactionModel.fromJSON({
      ...item,
      category: category && {
        excludeFromTotals: category.excludeFromTotals,
        name: category.name,
        systemKey: category.systemKey,
      },
      financing: lookups.financings?.[item.financingId as string],
      routine: toRoutineRef(lookups.routines?.[item.routineId as string]),
      routineTask: toRoutineTaskRef(
        lookups.routineTasks?.[item.routineTaskId as string],
      ),
      split: toSplitRef(lookups.splits?.[item.splitId as string]),
      tags: tagIds.map((id) => ({ id, name: lookups.tags?.[id]?.name ?? "" })),
      transfer: toTransferRef(lookups.transfers?.[item.transferId as string]),
      trip: lookups.trips?.[item.tripId as string],
    });
  }

  // Same shape as the API: also what the repository cache stores.
  toJSON() {
    return {
      accountId: this.accountId ?? null,
      category: {
        excludeFromTotals: this.excludeFromTotals,
        name: this.category,
        systemKey: this.systemKey ?? null,
      },
      categoryId: this.categoryId,
      creditCardId: this.creditCardId ?? null,
      currency: this.currency,
      date: isoToCalendarDate(this.date),
      description: this.description,
      earlyPayment: this.earlyPayment ?? null,
      id: this.id,
      installmentCount: this.installmentCount ?? null,
      installmentNumber: this.installmentNumber ?? null,
      installmentPlanId: this.installmentPlanId ?? null,
      invoiceMonth: this.invoiceMonth ?? null,
      notes: this.notes ?? null,
      occurrenceCount: this.occurrenceCount ?? null,
      occurrenceNumber: this.occurrenceNumber ?? null,
      owner: this.owner,
      ownerId: this.ownerId,
      paid: this.paid,
      // Lean like the API: only a projected row carries the flag.
      ...(this.projected ? { projected: true } : {}),
      recurrenceFrequency: this.recurrenceFrequency ?? null,
      recurrenceId: this.recurrenceId ?? null,
      tags: this.tags,
      // Spec 098: kept so a cached row still draws its transfer.
      ...(this.transfer ? { transfer: this.transfer } : {}),
      ...(this.descriptionInherited ? { descriptionInherited: true } : {}),
      ...(this.externalLock ? { externalLock: this.externalLock } : {}),
      // Spec 119: kept so a cached part still draws its split.
      ...(this.split ? { split: this.split } : {}),
      ...(this.splitId ? { splitId: this.splitId } : {}),
      ...(this.splitPosition === undefined
        ? {}
        : { splitPosition: this.splitPosition }),
      ...(this.transferId ? { transferId: this.transferId } : {}),
      // Spec 145: kept so a cached row still shows its estimate and original amount.
      ...(this.estimated ? { estimated: true } : {}),
      ...(this.local ? { local: this.local } : {}),
      // Spec 144: kept so a cached row still draws its trip chip.
      ...(this.financing ? { financing: this.financing } : {}),
      ...(this.financingId ? { financingId: this.financingId } : {}),
      // Spec 187: kept so a cached row still draws its routine chip.
      ...(this.routine ? { routine: this.routine } : {}),
      ...(this.routineId ? { routineId: this.routineId } : {}),
      ...(this.routineManaged ? { routineManaged: true } : {}),
      ...(this.routineTask ? { routineTask: this.routineTask } : {}),
      ...(this.routineTaskId ? { routineTaskId: this.routineTaskId } : {}),
      ...(this.trip ? { trip: this.trip } : {}),
      ...(this.tripId ? { tripId: this.tripId } : {}),
      type: this.type,
      value: signedDecimalStringToCents(this.value),
    };
  }
}

function optionalCents(value: unknown) {
  return typeof value === "number" ? centsToDecimalString(value) : undefined;
}

// Spec 145: the API sends `local: { originalAmount, originalCurrency, fxRate }` only on a local-currency row.
function toLocalAmount(value: unknown): LocalAmountEntity | undefined {
  const data = value as null | Record<string, unknown> | undefined;

  if (!data || typeof data.originalAmount !== "number") {
    return undefined;
  }

  return {
    fxRate: String(data.fxRate),
    originalAmount: data.originalAmount,
    originalCurrency: String(data.originalCurrency),
  };
}

// Spec 187: the chip only needs the name, color and icon (the lookup also carries the id).
function toRoutineRef(
  ref: undefined | { color: string; icon: string; name: string },
): TransactionModel["routine"] {
  return ref && { color: ref.color, icon: ref.icon, name: ref.name };
}

function toRoutineTaskRef(
  ref: undefined | { name: string },
): TransactionModel["routineTask"] {
  return ref && { name: ref.name };
}

// A split lookup of the API (cents) as the row model keeps it (decimal text).
function toSplitRef(
  lookup?: Record<string, unknown>,
): SplitRefModel | undefined {
  if (!lookup) {
    return undefined;
  }

  return {
    description: lookup.description as string,
    matchedCount: Number(lookup.matchedCount),
    matchedTotal: centsToDecimalString(Number(lookup.matchedTotal)),
    notes: (lookup.notes as null | string) ?? undefined,
    occurrenceNumber: (lookup.occurrenceNumber as null | number) ?? undefined,
    paid: (lookup.paid as boolean | undefined) ?? undefined,
    partCount: Number(lookup.partCount),
    recurrenceId: (lookup.recurrenceId as null | string) ?? undefined,
    stockPurchaseId: (lookup.stockPurchaseId as null | string) ?? undefined,
    total: centsToDecimalString(Number(lookup.total)),
    type: lookup.type as TransactionType,
  };
}

// A transfer lookup of the API (cents, calendar days) as the row model keeps it (decimal text, ISO instants).
function toTransferRef(
  lookup?: Record<string, unknown>,
): TransferRefModel | undefined {
  if (!lookup) {
    return undefined;
  }

  return {
    amountIn: optionalCents(lookup.amountIn),
    amountOut: optionalCents(lookup.amountOut),
    counterpartHidden: lookup.counterpartHidden === true,
    currencyIn: toCurrencyCode(lookup.currencyIn),
    currencyOut: toCurrencyCode(lookup.currencyOut),
    dateIn: calendarDateToIso(lookup.dateIn as string),
    dateOut: calendarDateToIso(lookup.dateOut as string),
    feeTransactionId: (lookup.feeTransactionId as string) ?? undefined,
    fromAccountId: (lookup.fromAccountId as string) ?? undefined,
    recurrenceId: (lookup.recurrenceId as string) ?? undefined,
    toAccountId: (lookup.toAccountId as string) ?? undefined,
  };
}

export default TransactionModel;
