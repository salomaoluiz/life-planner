import {
  AttachmentLink,
  AttachmentWrite,
  BookingAttachment,
  BookingAttachments,
  UploadFile,
} from "@domain/entities/travel/TripAttachmentEntities";
import {
  BookingCandidatesPage,
  BookingDetail,
  BookingKind,
  BookingStatus,
  TripBooking,
  TripBookingsPage,
} from "@domain/entities/travel/TripBookingEntities";
import {
  BudgetSuggestions,
  TripBudgetResult,
} from "@domain/entities/travel/TripBudgetEntities";
import {
  CalendarFile,
  CalendarLocale,
  TripCalendarFeed,
  TripCalendarState,
} from "@domain/entities/travel/TripCalendarEntities";
import {
  ChecklistApplyResult,
  ChecklistGroup,
  ChecklistItem,
  ChecklistPresetKey,
  ChecklistTemplate,
  ChecklistTemplateItem,
  ChecklistTemplateRead,
  ChecklistTemplatesResult,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import {
  ClosingGroupRows,
  ConfirmedAmount,
  ConfirmItem,
  TripClosing,
} from "@domain/entities/travel/TripClosingEntities";
import {
  CountResult,
  CurrencyView,
  WalletCandidate,
} from "@domain/entities/travel/TripCurrencyEntities";
import { TripDay } from "@domain/entities/travel/TripDayEntities";
import {
  TravelMode,
  Trip,
  TripEstimateMode,
  TripGroup,
  TripPage,
  TripStatus,
  TripTravelerInput,
} from "@domain/entities/travel/TripEntities";
import {
  FxRate,
  TripCandidateSource,
  TripExpensesPage,
  TripGroupType,
  TripLinkCandidatesPage,
  TripUnlinkScope,
} from "@domain/entities/travel/TripExpenseEntities";
import { TripHome } from "@domain/entities/travel/TripHomeEntities";
import {
  DayOrder,
  Itinerary,
  ItineraryItem,
  ItineraryItemKind,
  ItinerarySummary,
  ItineraryWriteResult,
  SavedItineraryDay,
} from "@domain/entities/travel/TripItineraryEntities";
import { TripNotices } from "@domain/entities/travel/TripNoticeEntities";
import {
  PackingApplyResult,
  PackingItem,
  PackingPresetKey,
  PackingQuantityMode,
  PackingTemplate,
  PackingTemplateItem,
  PackingTemplateRead,
  PackingTemplatesResult,
  PackingUnpackScope,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import {
  PlaceCategoriesResult,
  PlaceCategory,
  PlaceCost,
  PlacePriority,
  PlaceWriteResult,
  TripPlace,
  TripPlacesPage,
  VisitedPlacesPage,
} from "@domain/entities/travel/TripPlaceEntities";
import {
  TripCompare,
  TripCompareCandidatesPage,
  TripPhase,
  TripReport,
} from "@domain/entities/travel/TripReportEntities";
import {
  SavingsGoalResult,
  SavingsSourceCandidates,
  SavingsSourceKind,
} from "@domain/entities/travel/TripSavingsEntities";
import {
  SettlementCandidates,
  SettlementFinanceMode,
  SettlementKind,
  SettlementsPage,
} from "@domain/entities/travel/TripSettlementEntities";
import {
  SettlementWaiveResult,
  SettlementWriteResult,
} from "@domain/entities/travel/TripSettlementResults";
import {
  BulkSharesResult,
  GuestExpenseResult,
  SharePersonInput,
  ShareResult,
  ShareTarget,
  SplitDefaultRule,
  SplitItemsPage,
  SplitItemsState,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";
import {
  CityCandidates,
  TripWeather,
  WeatherDestination,
} from "@domain/entities/travel/TripWeatherEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 150 section 7.
export interface ApplyChecklistTemplatesParams {
  locale?: "en-US" | "pt-BR";
  templates: ({ preset: ChecklistPresetKey } | { templateId: string })[];
  tripId: string;
}

// Spec 156 section 7.
export interface ApplyPackingTemplatesParams {
  locale?: "en-US" | "pt-BR";
  templates: ({ preset: PackingPresetKey } | { templateId: string })[];
  travelerId?: null | string;
  tripId: string;
}

// Spec 143 section 7. Reads go straight to the API (React Query caches them).
export interface BookingBody {
  address?: null | string;
  confirmationCode?: null | string;
  destinationId?: null | string;
  end?: null | { date: string; time?: null | string };
  flightNumber?: null | string;
  from?: null | string;
  kind?: BookingKind;
  notes?: null | string;
  payAtProperty?: boolean;
  phone?: null | string;
  start?: { date: string; time?: null | string };
  status?: BookingStatus;
  supplier?: null | string;
  title?: string;
  to?: null | string;
  total?: null | { amount: number; currency: string };
  travelers?: { all: false; ids: string[] } | { all: true };
  url?: null | string;
}

// Spec 146 FR 6 and spec 161: what a move to the family removes.
export interface BudgetMovePreview {
  budgetLinesRemoved: number;
  savingsSourcesRemoved: number;
  savingsTransferUnlinked: boolean;
}

// Spec 159 section 7.
export interface BulkTripSharesParams {
  action: "EQUAL_ALL" | "OURS" | "UNDECIDED";
  filter?: "UNDECIDED";
  id: string;
  targets?: ShareTarget[];
}

export interface ChecklistItemBody {
  daysBefore?: null | number;
  group?: ChecklistGroup;
  notes?: null | string;
  title?: string;
  travelerId?: null | string;
}

export interface ConfirmEstimatedParams {
  iofBp?: number;
  items: ConfirmItem[];
}

export interface ConfirmTransactionAmountParams {
  id: string;
  // Spec 163 FR 10: the IOF embedded in `value` (BRL cents), stored apart.
  iofAmount?: number;
  // Cents (BRL) of the real amount, as on the invoice.
  value: number;
}

// Spec 162: the wallets, the plan and the purchases of a trip with a destination currency; `today` is the client day.
export interface CountCashParams {
  accountId: string;
  categoryId: string;
  counted: number;
  date?: null | string;
  description?: string;
  id: string;
  today: string;
}
export interface CreateChecklistItemsParams extends ChecklistItemBody {
  perTraveler?: boolean;
  title: string;
  tripId: string;
}

export interface CreateChecklistTemplateParams {
  items: ChecklistTemplateItem[];
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface CreateGuestExpenseParams extends GuestExpenseFields {
  tripId: string;
}

export interface CreateItineraryItemParams {
  day: string;
  endTime?: null | string;
  kind: ItineraryItemKind;
  notes?: null | string;
  placeId?: string;
  position?: number;
  startTime?: null | string;
  title?: string;
  tripId: string;
}

export interface CreatePackingItemsParams extends PackingItemBody {
  category: string;
  name: string;
  perTraveler?: boolean;
  tripId: string;
}

export interface CreatePackingTemplateParams {
  items: PackingTemplateItem[];
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface CreatePlaceCategoryParams {
  icon: string;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
  // The color the category stores (a swatch of the editor).
  swatch: string;
}

export interface CreateSettlementParams {
  accountId?: string;
  amount?: number;
  currency?: string;
  date?: string;
  financeMode: SettlementFinanceMode;
  from: string;
  fxRate?: string;
  kind?: SettlementKind;
  note?: null | string;
  to: string;
  transactionId?: string;
  tripId: string;
}

export interface CreateTripBookingParams extends BookingBody {
  kind: BookingKind;
  start: { date: string; time?: null | string };
  title: string;
  tripId: string;
}

export interface CreateTripParams extends TripFields {
  ownerId: string;
  ownerType: OwnerType;
  today: string;
}

export interface CreateTripPlaceParams extends PlaceFields {
  name: string;
  tripId: string;
}

export interface CreateWalletParams {
  id: string;
  name: string;
  owner: "FAMILY" | "USER";
  today: string;
}

export interface DeleteTripShareParams {
  id: string;
  target: ShareTarget;
}

export interface DismissTripFromHomeParams {
  id: string;
}
export interface DownloadBookingCalendarParams {
  id: string;
  locale: CalendarLocale;
}
export interface DownloadTripCalendarParams {
  includeItinerary: boolean;
  includeTrip: boolean;
  locale: CalendarLocale;
  tripId: string;
}
export interface ExchangeBackParams {
  amountOut: number;
  date: string;
  description?: string;
  fee: null | number;
  id: string;
  received: number;
  toAccountId: string;
  today: string;
  walletAccountId: string;
}

export interface GetBookingCandidatesParams {
  id: string;
  q?: string;
  source?: "ALL" | "FAMILY" | "PERSONAL";
}

export interface GetBudgetMovePreviewParams {
  familyId: string;
  id: string;
}

export interface GetCityCandidatesParams {
  destinationId: string;
  id: string;
  q?: string;
}

export interface GetClosingGroupParams {
  id: string;
  key: string;
  today: string;
}

export interface GetClosingParams {
  id: string;
  today: string;
}

export interface GetCompareCandidatesParams {
  cursor?: string;
}
export interface GetCurrencyParams {
  id: string;
  today: string;
}
export interface GetFxRateParams {
  currency: string;
  // `YYYY-MM-DD`
  date: string;
}
export interface GetGuestSuggestionsParams {
  ownerId: string;
  q?: string;
}
export interface GetHomeTripsParams {
  ownerIds: string[];
  today: string;
}
export interface GetItineraryParams {
  id: string;
  today: string;
}
export interface GetPlaceCategoriesParams {
  ownerId: string;
  ownerType: OwnerType;
}
// Spec 161: the goal of a trip, read and written with the client's `today`.
export interface GetSavingsGoalParams {
  id: string;
  today: string;
}

export interface GetSettlementCandidatesParams {
  currency: string;
  date: string;
  direction: "IN" | "OUT";
  id: string;
}

export interface GetSettlementsParams {
  cursor?: string;
  id: string;
  travelerId?: string;
}

export interface GetSplitItemsParams {
  cursor?: string;
  id: string;
  state: SplitItemsState;
}

export interface GetTripBookingsParams {
  id: string;
  kind?: BookingKind;
  status?: BookingStatus;
  summary?: boolean;
  today: string;
}
export interface GetTripBudgetParams {
  id: string;
  today: string;
}
export interface GetTripChecklistParams {
  summary?: boolean;
  today: string;
  tripId: string;
}

// Spec 148: 2 to 4 trips, the same ids in the same order as the columns.
export interface GetTripCompareParams {
  ids: string[];
  today: string;
}

export interface GetTripDayParams {
  id: string;
  // Spec 147 FR 21: only the numbers the Finances banner needs.
  summary?: boolean;
  today: string;
}

export interface GetTripExpensesParams {
  // Spec 146: a budget line id, or `OTHER` for the rows in no line.
  budgetLineId?: string;
  cursor?: string;
  // Spec 147 FR 18: only the rows of this day (`YYYY-MM-DD`).
  date?: string;
  // Spec 145: only the rows whose BRL amount is still an estimate.
  estimated?: boolean;
  id: string;
  // Spec 148 FR 20: only the rows before, inside or after the trip dates.
  phase?: TripPhase;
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

export interface GetTripPackingParams {
  summary?: boolean;
  tripId: string;
}

export interface GetTripParams {
  id: string;
  today: string;
}

export interface GetTripPlacesParams {
  id: string;
  // Only the first five and the counts (the trip detail).
  summary?: boolean;
  today: string;
}

export interface GetTripReportParams {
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
export interface GetTripSplitParams {
  id: string;
  summary?: boolean;
}
export interface GetTripWeatherParams {
  destinationId?: string;
  id: string;
}
export interface GetVisitedPlacesParams {
  categoryKey?: string;
  cursor?: string;
  minRating?: number;
  q?: string;
  recommended?: boolean;
}
export interface GuestExpenseFields {
  amount: number;
  categoryId?: null | string;
  currency: string;
  date: string;
  description: string;
  fxRate?: string;
  notes?: null | string;
  paidByTravelerId: string;
  share: { mode: "AMOUNTS" | "EQUAL" | "WEIGHTS"; people: SharePersonInput[] };
}
export interface LinkBookingAttachmentParams {
  disposition?: "attachment" | "inline";
  id: string;
}
export interface LinkBookingRowsParams {
  id: string;
  items: { groupId: string; groupType: TripGroupType }[];
}
export interface LinkTripRowsParams {
  id: string;
  items: { groupId: string; groupType: TripGroupType }[];
}
export interface MarkWalletParams {
  accountId: string;
  id: string;
  // `undefined` leaves the opening rate as it is; `null` goes back to the computed one.
  openingRate?: null | string;
  today: string;
}
export interface PackingItemBody {
  category?: string;
  name?: string;
  notes?: null | string;
  quantity?: null | number;
  quantityMax?: null | number;
  quantityMode?: PackingQuantityMode;
  toBuy?: boolean;
  travelerId?: null | string;
}

// Spec 149: every field of a place; `null` clears an optional one on update.
export interface PlaceFields {
  address?: null | string;
  categoryId?: null | string;
  // A suggested category the server creates for the trip owner on first use.
  categorySuggestionKey?: string;
  cost?: null | PlaceCost;
  destinationId?: null | string;
  // The language of a suggested category's name (en-US or pt-BR).
  language?: string;
  mapsUrl?: null | string;
  name?: string;
  notes?: null | string;
  openingHours?: null | string;
  priority?: PlacePriority;
}

export interface RegisterPurchaseParams {
  date: string;
  description?: string;
  fee: null | number;
  fromAccountId: string;
  id: string;
  notes?: null | string;
  paid: number;
  received: number;
  today: string;
  walletAccountId: string;
}

export interface RenameBookingAttachmentParams {
  id: string;
  name: string;
}

export interface RenamePackingCategoryParams {
  from: string;
  to: string;
  tripId: string;
}
export interface ReorderBookingAttachmentsParams {
  bookingId: string;
  ids: string[];
}
export interface ReorderItineraryDayParams {
  date: string;
  itemIds: string[];
  tripId: string;
}
export interface SaveChecklistAsTemplateParams {
  name: string;
  ownerId: string;
  ownerType: OwnerType;
  tripId: string;
}
export interface SaveCurrencyPlanParams {
  alertRate: null | string;
  id: string;
  target: number;
  today: string;
}
export interface SavePackingAsTemplateParams {
  name: string;
  ownerId: string;
  ownerType: OwnerType;
  tripId: string;
}
export interface SaveSavingsGoalParams {
  deadline: string;
  followBudget: boolean;
  id: string;
  sources: { capAmount: null | number; id: string; kind: SavingsSourceKind }[];
  targetAmount: null | number;
  today: string;
}
export interface SaveTripBudgetParams {
  id: string;
  lines: { amount: number; categoryId: string; inDaily: boolean }[];
  // `null` leaves "Others" without an amount.
  otherAmount: null | number;
  otherInDaily: boolean;
  today: string;
}
export interface SetDestinationCityParams {
  destinationId: string;
  id: string;
  q?: string;
  sourceId: number;
}
export interface SetItineraryDayParams {
  date: string;
  destinationId: null | string;
  title: null | string;
  tripId: string;
}
export interface SetLeftoverKeptParams {
  accountId: string;
  id: string;
  kept: boolean;
  today: string;
}
export interface SetPlaceVisitParams {
  id: string;
  rating?: null | number;
  recommend?: boolean | null;
  visitedOn: string;
}
export interface SetSavingsTransferParams {
  id: string;
  recurrenceId: string;
  today: string;
}
export interface SetSplitGroupsParams {
  groups: { id?: string; name?: string; travelerIds: string[] }[];
  id: string;
}
export interface SetSplitSettingsParams {
  defaultRule: SplitDefaultRule;
  enabled: boolean;
  id: string;
}
export interface SetTravelModeParams {
  enabled: boolean;
  id: string;
}
export interface SetTripShareParams {
  id: string;
  mode?: "AMOUNTS" | "EQUAL" | "WEIGHTS";
  people?: SharePersonInput[];
  state: "OURS" | "SHARED";
  target: ShareTarget;
}

export type TravelRepository = {
  // Spec 155: the preparation checklist of a trip and its templates.
  applyChecklistTemplates(
    params: ApplyChecklistTemplatesParams,
  ): Promise<ChecklistApplyResult>;
  // Spec 156: the packing list of a trip and its templates.
  applyPackingTemplates(
    params: ApplyPackingTemplatesParams,
  ): Promise<PackingApplyResult>;
  // Spec 159: the split of a trip's expenses, its items, its writes and the expenses paid by guests.
  bulkTripShares(params: BulkTripSharesParams): Promise<BulkSharesResult>;
  clearChecklistItemDone(id: string): Promise<ChecklistItem>;
  clearPackingItemPacked(id: string): Promise<PackingItem>;
  // Spec 149: places, visits and place categories.
  clearPlaceVisit(id: string): Promise<TripPlace>;
  // Spec 161: the goal (with its sources and the monthly transfer) and what feeds it.
  clearSavingsTransfer(id: string): Promise<void>;
  confirmEstimatedAmounts(
    params: ConfirmEstimatedParams,
  ): Promise<ConfirmedAmount[]>;
  // Spec 145 rule 17: the real BRL amount of an estimated row.
  confirmTransactionAmount(
    params: ConfirmTransactionAmountParams,
  ): Promise<void>;
  // Spec 162: currency exchange and wallets.
  countCash(params: CountCashParams): Promise<CountResult>;
  createChecklistItems(
    params: CreateChecklistItemsParams,
  ): Promise<{ items: ChecklistItem[] }>;
  createChecklistTemplate(
    params: CreateChecklistTemplateParams,
  ): Promise<ChecklistTemplate>;
  createGuestExpense(
    params: CreateGuestExpenseParams,
  ): Promise<GuestExpenseResult>;
  // Spec 150: the itinerary of a trip.
  createItineraryItem(
    params: CreateItineraryItemParams,
  ): Promise<{ day: DayOrder; item: ItineraryItem }>;
  createPackingItems(
    params: CreatePackingItemsParams,
  ): Promise<{ items: PackingItem[] }>;
  createPackingTemplate(
    params: CreatePackingTemplateParams,
  ): Promise<PackingTemplate>;
  createPlaceCategory(
    params: CreatePlaceCategoryParams,
  ): Promise<PlaceCategory>;
  createTrip(params: CreateTripParams): Promise<Trip>;
  // Spec 151: bookings of a trip.
  createTripBooking(params: CreateTripBookingParams): Promise<TripBooking>;
  // Spec 152: files attached to a booking.
  createTripCalendarFeed(
    params: TripCalendarFeedParams,
  ): Promise<TripCalendarFeed>;
  createTripPlace(params: CreateTripPlaceParams): Promise<PlaceWriteResult>;
  // Spec 160: payments between the split groups of a trip.
  createTripSettlement(
    params: CreateSettlementParams,
  ): Promise<SettlementWriteResult>;
  createWallet(params: CreateWalletParams): Promise<CurrencyView>;
  deleteBookingAttachment(id: string): Promise<void>;
  deleteChecklistItem(id: string): Promise<void>;
  deleteChecklistTemplate(id: string): Promise<void>;
  deleteCurrencyPlan(id: string): Promise<void>;
  deleteGuestExpense(id: string): Promise<void>;
  deleteItineraryItem(id: string): Promise<void>;
  deletePackingItem(id: string): Promise<void>;
  deletePackingTemplate(id: string): Promise<void>;
  deletePlaceCategory(id: string): Promise<void>;
  deleteSavingsGoal(id: string): Promise<void>;
  deleteTrip(id: string): Promise<void>;
  deleteTripBooking(id: string): Promise<void>;
  // Spec 146 FR 14: removes the budget of the trip (its expenses stay).
  deleteTripBudget(id: string): Promise<void>;
  deleteTripCalendarFeed(tripId: string): Promise<void>;
  deleteTripPlace(id: string): Promise<void>;
  deleteTripSettlement(id: string): Promise<void>;
  deleteTripShare(params: DeleteTripShareParams): Promise<void>;
  // Spec 154 FR 16: hides the AFTER card of a trip from the Home of the caller.
  dismissTripFromHome(params: DismissTripFromHomeParams): Promise<void>;
  downloadBookingCalendar(
    params: DownloadBookingCalendarParams,
  ): Promise<CalendarFile>;
  downloadTripCalendar(
    params: DownloadTripCalendarParams,
  ): Promise<CalendarFile>;
  exchangeBack(params: ExchangeBackParams): Promise<CurrencyView>;
  getBookingAttachments(bookingId: string): Promise<BookingAttachments>;
  getBookingCandidates(
    params: GetBookingCandidatesParams,
  ): Promise<BookingCandidatesPage>;
  // Spec 145 FR 12: the rate of the day (`404 FX_RATE_UNAVAILABLE` throws `FxRateUnavailable`).
  // Spec 146 FR 6: how many budget lines a move to the family would remove.
  getBudgetMovePreview(
    params: GetBudgetMovePreviewParams,
  ): Promise<BudgetMovePreview>;
  // Spec 146 FR 13: categories to start a budget from.
  getBudgetSuggestions(id: string): Promise<BudgetSuggestions>;
  getChecklistTemplate(id: string): Promise<ChecklistTemplateRead>;
  getChecklistTemplates(locale?: string): Promise<ChecklistTemplatesResult>;
  getCityCandidates(params: GetCityCandidatesParams): Promise<CityCandidates>;
  getClosing(params: GetClosingParams): Promise<TripClosing>;
  getClosingGroup(params: GetClosingGroupParams): Promise<ClosingGroupRows>;
  getCompareCandidates(
    params: GetCompareCandidatesParams,
  ): Promise<TripCompareCandidatesPage>;
  getCurrency(params: GetCurrencyParams): Promise<CurrencyView>;
  getFxRate(params: GetFxRateParams): Promise<FxRate>;
  getGuestSuggestions(params: GetGuestSuggestionsParams): Promise<string[]>;
  // Spec 154: the trip cards of the Home, in one request.
  getHomeTrips(params: GetHomeTripsParams): Promise<TripHome>;
  getItinerary(params: GetItineraryParams): Promise<Itinerary>;
  getItinerarySummary(params: GetItineraryParams): Promise<ItinerarySummary>;
  getPackingTemplate(id: string): Promise<PackingTemplateRead>;
  getPackingTemplates(locale?: string): Promise<PackingTemplatesResult>;
  getPlaceCategories(
    params: GetPlaceCategoriesParams,
  ): Promise<PlaceCategoriesResult>;
  getSavingsCandidates(
    params: GetSavingsGoalParams,
  ): Promise<SavingsSourceCandidates>;
  getSavingsGoal(params: GetSavingsGoalParams): Promise<SavingsGoalResult>;
  getSettlementCandidates(
    params: GetSettlementCandidatesParams,
  ): Promise<SettlementCandidates>;
  getSplitItems(params: GetSplitItemsParams): Promise<SplitItemsPage>;
  // Spec 145 FR 4: the trips whose travel mode is on for the caller.
  getTravelMode(): Promise<TravelMode>;
  getTrip(params: GetTripParams): Promise<Trip>;
  getTripBooking(id: string): Promise<BookingDetail>;
  getTripBookings(params: GetTripBookingsParams): Promise<TripBookingsPage>;
  // Spec 146: the budget with spent and planned per line (`budget` is null when there is none).
  getTripBudget(params: GetTripBudgetParams): Promise<TripBudgetResult>;
  getTripCalendarFeed(tripId: string): Promise<TripCalendarState>;
  getTripChecklist(params: GetTripChecklistParams): Promise<TripChecklist>;
  getTripCompare(params: GetTripCompareParams): Promise<TripCompare>;
  // Spec 147: the day panel (`available: false` outside the trip days).
  getTripDay(params: GetTripDayParams): Promise<TripDay>;
  getTripExpenses(params: GetTripExpensesParams): Promise<TripExpensesPage>;
  getTripLinkCandidates(
    params: GetTripLinkCandidatesParams,
  ): Promise<TripLinkCandidatesPage>;
  // Spec 157: the requester's mute and next timed reminders on a trip.
  getTripNotices(tripId: string): Promise<TripNotices>;
  getTripPacking(params: GetTripPackingParams): Promise<TripPacking>;
  getTripPlaces(params: GetTripPlacesParams): Promise<TripPlacesPage>;
  getTripReport(params: GetTripReportParams): Promise<TripReport>;
  getTrips(params: GetTripsParams): Promise<TripPage>;
  getTripSettlements(params: GetSettlementsParams): Promise<SettlementsPage>;
  getTripSplit(params: GetTripSplitParams): Promise<TripSplit>;
  // Spec 158: the weather of a trip (optionally forced to one destination) and the candidate cities of a destination.
  getTripWeather(params: GetTripWeatherParams): Promise<TripWeather>;
  getVisitedPlaces(params: GetVisitedPlacesParams): Promise<VisitedPlacesPage>;
  getWalletCandidates(params: GetCurrencyParams): Promise<WalletCandidate[]>;
  linkBookingAttachment(
    params: LinkBookingAttachmentParams,
  ): Promise<AttachmentLink>;
  linkBookingRows(
    params: LinkBookingRowsParams,
  ): Promise<{ addedToTrip: number; linked: number }>;
  // Spec 144: resolves with the number of rows linked.
  linkTripRows(params: LinkTripRowsParams): Promise<number>;
  markWallet(params: MarkWalletParams): Promise<CurrencyView>;
  registerPurchase(params: RegisterPurchaseParams): Promise<CurrencyView>;
  renameBookingAttachment(
    params: RenameBookingAttachmentParams,
  ): Promise<BookingAttachment>;
  renamePackingCategory(
    params: RenamePackingCategoryParams,
  ): Promise<{ updated: number }>;
  reorderBookingAttachments(
    params: ReorderBookingAttachmentsParams,
  ): Promise<void>;
  reorderItineraryDay(params: ReorderItineraryDayParams): Promise<DayOrder>;
  rotateTripCalendarFeed(tripId: string): Promise<TripCalendarFeed>;
  saveCurrencyPlan(params: SaveCurrencyPlanParams): Promise<CurrencyView>;
  saveSavingsGoal(params: SaveSavingsGoalParams): Promise<SavingsGoalResult>;
  // Spec 146 FR 14: replaces the whole budget.
  saveTripBudget(params: SaveTripBudgetParams): Promise<TripBudgetResult>;
  saveTripChecklistAsTemplate(
    params: SaveChecklistAsTemplateParams,
  ): Promise<ChecklistTemplate>;
  saveTripPackingAsTemplate(
    params: SavePackingAsTemplateParams,
  ): Promise<PackingTemplate>;
  setChecklistItemDone(id: string): Promise<ChecklistItem>;
  setClosingPreference(iofBp: number): Promise<void>;
  // Spec 145 FR 2: turns the caller's mode on a trip on or off.
  setDestinationCity(
    params: SetDestinationCityParams,
  ): Promise<WeatherDestination>;
  setItineraryDay(
    params: SetItineraryDayParams,
  ): Promise<null | SavedItineraryDay>;
  setLeftoverKept(params: SetLeftoverKeptParams): Promise<TripClosing>;
  setPackingItemPacked(id: string): Promise<PackingItem>;
  setPlaceVisit(params: SetPlaceVisitParams): Promise<TripPlace>;
  setSavingsTransfer(
    params: SetSavingsTransferParams,
  ): Promise<SavingsGoalResult>;
  setSplitGroups(params: SetSplitGroupsParams): Promise<TripSplit>;
  setSplitSettings(params: SetSplitSettingsParams): Promise<TripSplit>;
  setTravelMode(params: SetTravelModeParams): Promise<void>;
  setTripNoticesMuted(params: {
    id: string;
    muted: boolean;
  }): Promise<TripNotices>;
  setTripShare(params: SetTripShareParams): Promise<ShareResult>;
  unlinkBookingRow(params: UnlinkBookingRowParams): Promise<void>;
  unlinkTripRow(params: UnlinkTripRowParams): Promise<void>;
  unmarkWallet(params: UnmarkWalletParams): Promise<void>;
  unpackTripItems(params: UnpackTripItemsParams): Promise<{ unpacked: number }>;
  updateChecklistItem(
    params: UpdateChecklistItemParams,
  ): Promise<ChecklistItem>;
  updateChecklistTemplate(
    params: UpdateChecklistTemplateParams,
  ): Promise<ChecklistTemplate>;
  updateGuestExpense(
    params: UpdateGuestExpenseParams,
  ): Promise<GuestExpenseResult>;
  updateItineraryItem(
    params: UpdateItineraryItemParams,
  ): Promise<ItineraryWriteResult>;
  updatePackingItem(params: UpdatePackingItemParams): Promise<PackingItem>;
  updatePackingTemplate(
    params: UpdatePackingTemplateParams,
  ): Promise<PackingTemplate>;
  updatePlaceCategory(
    params: UpdatePlaceCategoryParams,
  ): Promise<PlaceCategory>;
  updateTrip(params: UpdateTripParams): Promise<Trip>;
  updateTripBooking(params: UpdateTripBookingParams): Promise<TripBooking>;
  updateTripCalendarFeed(
    params: TripCalendarFeedParams,
  ): Promise<TripCalendarFeed>;
  updateTripPlace(params: UpdateTripPlaceParams): Promise<PlaceWriteResult>;
  updateTripSettlement(
    params: UpdateSettlementParams,
  ): Promise<SettlementWriteResult>;
  uploadBookingAttachment(
    params: UploadBookingAttachmentParams,
  ): Promise<AttachmentWrite>;
  waiveTripDebt(params: WaiveDebtParams): Promise<SettlementWaiveResult>;
};

export interface TripCalendarFeedParams {
  includeItinerary?: boolean;
  includeTrip?: boolean;
  locale?: CalendarLocale;
  tripId: string;
}

export interface TripEstimateInput {
  amount: number;
  mode: TripEstimateMode;
}

export interface TripFields {
  color?: string;
  // `null` clears the destination currency (BRL only).
  currency?: null | string;
  destinations: { countryCode: string; id?: string; name: string }[];
  // Spec 164 FR 4: duration of an idea (accepted only while status is IDEA).
  durationDays?: null | number;
  // Spec 164 FR 2: `null` or omitted clears the dates of an idea; both required otherwise.
  endDate?: null | string;
  // Spec 164 FR 5: `null` clears the estimated cost (always BRL cents).
  estimate?: null | TripEstimateInput;
  icon?: string;
  name: string;
  // Spec 164 FR 7: `null` clears the note.
  notes?: null | string;
  startDate?: null | string;
  status?: TripStatus;
  travelers: TripTravelerInput[];
  // Spec 164 FR 3: optional "when" of an idea (month only with a year).
  whenMonth?: null | number;
  whenYear?: null | number;
}

export interface UnlinkBookingRowParams {
  groupId: string;
  groupType: TripGroupType;
  id: string;
}

export interface UnlinkTripRowParams {
  id: string;
  rowId: string;
  // Required for a row of an installment plan or a series.
  scope?: TripUnlinkScope;
}

export interface UnmarkWalletParams {
  accountId: string;
  id: string;
}
export interface UnpackTripItemsParams {
  scope: PackingUnpackScope;
  travelerId?: string;
  tripId: string;
}
export interface UpdateChecklistItemParams extends ChecklistItemBody {
  id: string;
}

export interface UpdateChecklistTemplateParams {
  id: string;
  items?: ChecklistTemplateItem[];
  name?: string;
}

export interface UpdateGuestExpenseParams extends Partial<GuestExpenseFields> {
  id: string;
}

export interface UpdateItineraryItemParams {
  day?: string;
  endTime?: null | string;
  id: string;
  notes?: null | string;
  placeId?: string;
  position?: number;
  startTime?: null | string;
  title?: string;
}

export interface UpdatePackingItemParams extends PackingItemBody {
  id: string;
}

export interface UpdatePackingTemplateParams {
  id: string;
  items?: PackingTemplateItem[];
  name?: string;
}

export interface UpdatePlaceCategoryParams {
  archived?: boolean;
  icon?: string;
  id: string;
  name?: string;
  swatch?: string;
}

export interface UpdateSettlementParams {
  accountId?: string;
  amount?: number;
  currency?: string;
  date?: string;
  financeMode?: SettlementFinanceMode;
  from?: string;
  fxRate?: string;
  id: string;
  note?: null | string;
  to?: string;
  transactionId?: string;
}

export interface UpdateTripBookingParams extends BookingBody {
  id: string;
}

// Any subset of the fields; `ownerType`/`ownerId` only move a personal trip to a family.
export interface UpdateTripParams extends Partial<TripFields> {
  id: string;
  ownerId?: string;
  ownerType?: OwnerType;
  // Spec 150 FR 22: move the itinerary together with the dates (same length only).
  // Spec 159 FR 27: the user confirmed removing travelers who are in the split.
  redistributeShares?: boolean;
  shiftItinerary?: boolean;
  today: string;
}

export interface UpdateTripPlaceParams extends PlaceFields {
  id: string;
}
export interface UploadBookingAttachmentParams {
  bookingId: string;
  file: UploadFile;
  // The display name without extension (camera photos: "Photo <date>").
  name?: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}
export interface WaiveDebtParams {
  group: string;
  id: string;
}
