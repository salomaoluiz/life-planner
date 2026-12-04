import {
  Trip,
  TripGroup,
  TripPage,
  TripStatus,
  TripTravelerInput,
} from "@domain/entities/travel/TripEntities";
import {
  TripCandidateSource,
  TripExpensesPage,
  TripGroupType,
  TripLinkCandidatesPage,
  TripUnlinkScope,
} from "@domain/entities/travel/TripExpenseEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export interface CreateTripParams extends TripFields {
  ownerId: string;
  ownerType: OwnerType;
  today: string;
}

export interface GetGuestSuggestionsParams {
  ownerId: string;
  q?: string;
}

export interface GetTripExpensesParams {
  cursor?: string;
  id: string;
  today: string;
}

export interface GetTripLinkCandidatesParams {
  cursor?: string;
  from?: string;
  id: string;
  q?: string;
  source?: TripCandidateSource;
  to?: string;
}

export interface GetTripParams {
  id: string;
  today: string;
}

export interface GetTripsParams {
  cursor?: string;
  group: TripGroup;
  includeCancelled?: boolean;
  ownerId?: string;
  // The caller's local day (`YYYY-MM-DD`), for the status suggestion.
  today: string;
}

export interface LinkTripRowsParams {
  id: string;
  items: { groupId: string; groupType: TripGroupType }[];
}

// Spec 143 section 7. Reads go straight to the API (React Query caches them).
export type TravelRepository = {
  createTrip(params: CreateTripParams): Promise<Trip>;
  deleteTrip(id: string): Promise<void>;
  getGuestSuggestions(params: GetGuestSuggestionsParams): Promise<string[]>;
  getTrip(params: GetTripParams): Promise<Trip>;
  getTripExpenses(params: GetTripExpensesParams): Promise<TripExpensesPage>;
  getTripLinkCandidates(
    params: GetTripLinkCandidatesParams,
  ): Promise<TripLinkCandidatesPage>;
  getTrips(params: GetTripsParams): Promise<TripPage>;
  // Spec 144: resolves with the number of rows linked.
  linkTripRows(params: LinkTripRowsParams): Promise<number>;
  unlinkTripRow(params: UnlinkTripRowParams): Promise<void>;
  updateTrip(params: UpdateTripParams): Promise<Trip>;
};

export interface TripFields {
  color?: string;
  // `null` clears the destination currency (BRL only).
  currency?: null | string;
  destinations: { countryCode: string; name: string }[];
  endDate: string;
  icon?: string;
  name: string;
  startDate: string;
  status?: TripStatus;
  travelers: TripTravelerInput[];
}

export interface UnlinkTripRowParams {
  id: string;
  rowId: string;
  // Required for a row of an installment plan or a series.
  scope?: TripUnlinkScope;
}

// Any subset of the fields; `ownerType`/`ownerId` only move a personal trip to a family.
export interface UpdateTripParams extends Partial<TripFields> {
  id: string;
  ownerId?: string;
  ownerType?: OwnerType;
  today: string;
}
