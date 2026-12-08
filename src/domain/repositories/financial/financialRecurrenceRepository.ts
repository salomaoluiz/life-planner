import ProjectedOccurrenceEntity from "@domain/entities/financial/ProjectedOccurrenceEntity";
import RecurrenceEntity, {
  RecurrenceFrequency,
  RecurrenceStatus,
} from "@domain/entities/financial/RecurrenceEntity";
import RecurrenceResultEntity from "@domain/entities/financial/RecurrenceResultEntity";
import TransactionEntity, {
  TransactionType,
} from "@domain/entities/financial/TransactionEntity";
import { TransactionQueryFilter } from "@domain/entities/financial/TransactionQueryFilter";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export type FinancialRecurrenceRepository = {
  createRecurrence(
    params: CreateRecurrenceRepositoryParams,
  ): Promise<RecurrenceResultEntity>;
  deleteOccurrence(params: DeleteOccurrenceRepositoryParams): Promise<void>;
  deleteRecurrence(
    params: DeleteRecurrenceRepositoryParams,
  ): Promise<DeleteRecurrenceResult>;
  getProjections(
    params: GetProjectionsRepositoryParams,
  ): Promise<ProjectedOccurrenceEntity[]>;
  getRecurrences(
    params: GetRecurrencesRepositoryParams,
  ): Promise<RecurrenceEntity[]>;
  materializeOccurrence(
    params: MaterializeOccurrenceRepositoryParams,
  ): Promise<TransactionEntity>;
  splitRecurrence(
    params: SplitRecurrenceRepositoryParams,
  ): Promise<RecurrenceResultEntity>;
  updateRecurrence(
    params: UpdateRecurrenceRepositoryParams,
  ): Promise<RecurrenceEntity>;
};

interface CreateRecurrenceRepositoryParams {
  accountId?: string;
  categoryId: string;
  creditCardId?: string;
  // ISO date-time of occurrence 1.
  date: string;
  description: string;
  // ISO date-time; omitted = no end date.
  endDate?: string;
  frequency: RecurrenceFrequency;
  notes?: null | string;
  owner: OwnerType;
  ownerId: string;
  // Occurrence 1 of an account series only.
  paid?: boolean;
  // Spec 096: every occurrence of a card expense series is born projected.
  projected?: boolean;
  tags?: string[];
  // Spec 144: link the new row (or group) to a trip.
  // Spec 151: the booking of the trip this row pays.
  tripBookingId?: string;
  tripId?: string;
  type: TransactionType;
  value: string;
}

interface DeleteOccurrenceRepositoryParams {
  confirmPaid?: boolean;
  occurrenceNumber: number;
  recurrenceId: string;
  scope: "ONLY_THIS" | "THIS_AND_NEXT";
}

interface DeleteRecurrenceRepositoryParams {
  confirmPaid?: boolean;
  id: string;
}

interface DeleteRecurrenceResult {
  deleted: number;
  detached: number;
}

interface GetProjectionsRepositoryParams {
  // Spec 045: category, tag, account, card and text filters (the months stay in `from`/`to`).
  filter?: TransactionQueryFilter;
  // `YYYY-MM`
  from: string;
  ownerIds: string[];
  to: string;
}

interface GetRecurrencesRepositoryParams {
  accountId?: string;
  creditCardId?: string;
  ownerIds?: string[];
  status?: RecurrenceStatus;
}

interface MaterializeOccurrenceRepositoryParams {
  categoryId?: string;
  date?: string;
  description?: string;
  notes?: null | string;
  occurrenceNumber: number;
  paid?: boolean;
  recurrenceId: string;
  tags?: string[];
  value?: string;
}

interface SplitRecurrenceRepositoryParams {
  accountId?: string;
  categoryId?: string;
  creditCardId?: string;
  description?: string;
  // `null` removes the end date; omitted keeps it.
  endDate?: null | string;
  frequency?: RecurrenceFrequency;
  notes?: null | string;
  occurrenceNumber: number;
  recurrenceId: string;
  tags?: string[];
  value?: string;
}

interface UpdateRecurrenceRepositoryParams {
  categoryId?: string;
  description?: string;
  endDate?: null | string;
  id: string;
  notes?: null | string;
  tags?: string[];
  value?: string;
}

export {
  CreateRecurrenceRepositoryParams,
  DeleteOccurrenceRepositoryParams,
  DeleteRecurrenceRepositoryParams,
  DeleteRecurrenceResult,
  GetProjectionsRepositoryParams,
  GetRecurrencesRepositoryParams,
  MaterializeOccurrenceRepositoryParams,
  SplitRecurrenceRepositoryParams,
  UpdateRecurrenceRepositoryParams,
};
