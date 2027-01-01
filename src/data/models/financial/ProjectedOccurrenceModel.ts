import {
  CurrencyCode,
  DEFAULT_CURRENCY,
  toCurrencyCode,
} from "@domain/entities/financial/Currency";

import { calendarDateToIso } from "./calendarDate";
import { centsToDecimalString } from "./money";
import { TagRefModel, tagRefsFromJSON } from "./TagModel";
import {
  OwnerType,
  RecurrenceFrequency,
  TransactionType,
} from "./TransactionModel";

interface IProjectedOccurrenceModel {
  accountId?: string;
  accountName?: string;
  assetId?: string;
  category: string;
  categoryId: string;
  creditCardColor?: string;
  creditCardId?: string;
  creditCardLastDigits?: string;
  creditCardTitle?: string;
  currency?: CurrencyCode;
  date: string;
  description: string;
  frequency: RecurrenceFrequency;
  investmentIncomeSeriesId?: string;
  invoiceListDate?: string;
  invoiceMonth?: string;
  notes?: string;
  occurrenceCount?: number;
  occurrenceNumber: number;
  owner: OwnerType;
  ownerId: string;
  recurrenceId: string;
  routineId?: string;
  routineManaged?: boolean;
  routineTaskId?: string;
  tags?: TagRefModel[];
  transferSide?: "IN" | "OUT";
  type: TransactionType;
  value: string;
}

// API shape of an item of `GET /v1/finance/recurrences/projections`.
class ProjectedOccurrenceModel implements IProjectedOccurrenceModel {
  accountId?: string;
  accountName?: string;
  assetId?: string;
  category: string;
  categoryId: string;
  creditCardColor?: string;
  creditCardId?: string;
  creditCardLastDigits?: string;
  creditCardTitle?: string;
  currency: CurrencyCode;
  date: string;
  description: string;
  frequency: RecurrenceFrequency;
  investmentIncomeSeriesId?: string;
  invoiceListDate?: string;
  invoiceMonth?: string;
  notes?: string;
  occurrenceCount?: number;
  occurrenceNumber: number;
  owner: OwnerType;
  ownerId: string;
  recurrenceId: string;
  routineId?: string;
  routineManaged?: boolean;
  routineTaskId?: string;
  tags: TagRefModel[];
  transferSide?: "IN" | "OUT";
  type: TransactionType;
  value: string;

  constructor(params: IProjectedOccurrenceModel) {
    this.accountId = params.accountId;
    this.accountName = params.accountName;
    this.assetId = params.assetId;
    this.category = params.category;
    this.categoryId = params.categoryId;
    this.creditCardColor = params.creditCardColor;
    this.creditCardId = params.creditCardId;
    this.creditCardLastDigits = params.creditCardLastDigits;
    this.creditCardTitle = params.creditCardTitle;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.date = params.date;
    this.description = params.description;
    this.notes = params.notes;
    this.frequency = params.frequency;
    this.investmentIncomeSeriesId = params.investmentIncomeSeriesId;
    this.invoiceListDate = params.invoiceListDate;
    this.invoiceMonth = params.invoiceMonth;
    this.occurrenceCount = params.occurrenceCount;
    this.occurrenceNumber = params.occurrenceNumber;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.recurrenceId = params.recurrenceId;
    this.routineId = params.routineId;
    this.routineManaged = params.routineManaged;
    this.routineTaskId = params.routineTaskId;
    this.tags = params.tags ?? [];
    this.transferSide = params.transferSide;
    this.type = params.type;
    this.value = params.value;
  }

  static fromJSON(data: Record<string, unknown>): ProjectedOccurrenceModel {
    const account = data.account as
      | null
      | undefined
      | { id: string; name: string };
    const category = data.category as
      | undefined
      | { id?: string; name?: string };
    const card = data.creditCard as
      | null
      | undefined
      | { color?: string; id: string; lastDigits?: string; title: string };

    return new ProjectedOccurrenceModel({
      accountId: account?.id,
      accountName: account?.name,
      assetId: (data.assetId as string | undefined) ?? undefined,
      category: category?.name ?? "",
      categoryId: category?.id as string,
      creditCardColor: card?.color,
      creditCardId: card?.id,
      creditCardLastDigits: card?.lastDigits,
      creditCardTitle: card?.title,
      currency: toCurrencyCode(data.currency),
      date: calendarDateToIso(data.date as string),
      description: data.description as string,
      frequency: data.frequency as RecurrenceFrequency,
      investmentIncomeSeriesId:
        (data.investmentIncomeSeriesId as string | undefined) ?? undefined,
      invoiceListDate: (data.invoiceListDate as null | string) ?? undefined,
      invoiceMonth: (data.invoiceMonth as null | string) ?? undefined,
      notes: (data.notes as null | string) ?? undefined,
      occurrenceCount: (data.occurrenceCount as null | number) ?? undefined,
      occurrenceNumber: Number(data.occurrenceNumber),
      owner: data.owner as OwnerType,
      ownerId: data.ownerId as string,
      recurrenceId: data.recurrenceId as string,
      routineId: (data.routineId as null | string) ?? undefined,
      routineManaged: data.routineManaged === true ? true : undefined,
      routineTaskId: (data.routineTaskId as null | string) ?? undefined,
      tags: tagRefsFromJSON(data.tags),
      transferSide: (data.transferSide as "IN" | "OUT" | null) ?? undefined,
      type: data.type as TransactionType,
      value: centsToDecimalString(Number(data.value)),
    });
  }
}

export default ProjectedOccurrenceModel;
