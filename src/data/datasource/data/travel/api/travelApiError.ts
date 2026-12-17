import { ApiBusinessError, TripRefused } from "@domain/entities/errors";

import handleFinancialApiError from "../../financial/financialApiError";

const CODES = new Set([
  // Spec 152: the attachment refusals (422), the size (413), the stale order (409) and a broken link (403).
  "ATTACHMENT_BOOKING_LIMIT",
  "ATTACHMENT_LINK_INVALID",
  "ATTACHMENT_ORDER_STALE",
  "ATTACHMENT_QUOTA_EXCEEDED",
  "ATTACHMENT_TOO_LARGE",
  "ATTACHMENT_TYPE_NOT_ALLOWED",
  "ATTACHMENT_UNREADABLE",
  // Spec 151: the booking rules and the booking links.
  "BOOKING_CURRENCY_INVALID",
  "BOOKING_DATES_INVALID",
  "BOOKING_DESTINATION_INVALID",
  "BOOKING_LINK_CONFLICT",
  "BOOKING_LINK_LIMIT",
  "BOOKING_LINK_NOT_ALLOWED",
  "BOOKING_NOT_FOUND",
  "BOOKING_NOT_IN_CALENDAR",
  "BOOKING_TRAVELERS_INVALID",
  "BOOKING_TRIP_LIMIT",
  "BOOKING_TRIP_MISMATCH",
  "BOOKING_URL_INVALID",
  // Spec 146: the budget rules.
  "BUDGET_EMPTY",
  // Spec 153: a second link on the same trip.
  "CALENDAR_FEED_EXISTS",
  "CATEGORY_NOT_ALLOWED",
  // Spec 155: the checklist and template rules (422, 409).
  "CHECKLIST_TEMPLATE_EMPTY",
  "CHECKLIST_TEMPLATE_NAME_IN_USE",
  "CHECKLIST_TEMPLATE_TOO_LARGE",
  "CHECKLIST_TEMPLATES_LIMIT",
  "CHECKLIST_TRAVELER_INVALID",
  // Spec 161: the savings goal rules (422).
  // Spec 162: the currency, wallet and cash count refusals.
  "COUNT_ABOVE_BALANCE",
  "COUNTRY_INVALID",
  "CURRENCY_NOT_SUPPORTED",
  "DUPLICATE_CATEGORY",
  "EXCHANGE_TO_NOT_BRL",
  // Spec 159: the split rules (422) and the limits.
  "FX_RATE_REQUIRED",
  // Spec 145: the local-currency entry, the confirm and the rate of the day.
  "FX_RATE_UNAVAILABLE",
  "GUEST_EXPENSE_LIMIT",
  "GUEST_EXPENSE_PAYER_NOT_GUEST",
  "ICON_NOT_FOUND",
  // Spec 163: the closing refusals (422).
  "IOF_REQUIRED",
  "IOF_TOO_LARGE",
  "ITINERARY_BOOKING_ITEM",
  // Spec 150: the itinerary rules (422) and the stale order (409).
  "ITINERARY_DAY_LIMIT",
  "ITINERARY_DAY_OUT_OF_RANGE",
  "ITINERARY_DESTINATION_INVALID",
  "ITINERARY_ORDER_STALE",
  "ITINERARY_PLACE_INVALID",
  "ITINERARY_SHIFT_INVALID",
  "ITINERARY_TIME_INVALID",
  "ITINERARY_TRIP_LIMIT",
  "LOCAL_AMOUNT_MISMATCH",
  "LOCAL_CURRENCY_NOT_ALLOWED",
  "LOCAL_CURRENCY_NOT_TRIP_CURRENCY",
  "LOCAL_CURRENCY_REQUIRES_TRIP",
  "LOCAL_CURRENCY_SOURCE_NOT_BRL",
  // Spec 149: the place rules and the place category rules (409 and 422).
  "MAPS_URL_INVALID",
  "NOT_ESTIMATED",
  // Spec 156: the packing list and packing template rules (422, 409).
  "PACKING_TEMPLATE_EMPTY",
  "PACKING_TEMPLATE_NAME_IN_USE",
  "PACKING_TEMPLATE_QUANTITY",
  "PACKING_TEMPLATE_TOO_LARGE",
  "PACKING_TEMPLATES_LIMIT",
  "PACKING_TRAVELER_INVALID",
  "PLACE_CATEGORIES_LIMIT",
  "PLACE_CATEGORY_ARCHIVED",
  "PLACE_CATEGORY_IN_USE",
  "PLACE_CATEGORY_NAME_IN_USE",
  "PLACE_CATEGORY_NOT_ALLOWED",
  "PLACE_COST_CURRENCY_INVALID",
  "PLACE_DESTINATION_INVALID",
  "PURCHASE_FROM_NOT_BRL",
  "SAVINGS_DEADLINE_AFTER_START",
  "SAVINGS_SOURCE_ARCHIVED",
  "SAVINGS_SOURCE_DUPLICATE",
  "SAVINGS_SOURCE_NOT_OWNER",
  "SAVINGS_TARGET_REQUIRED",
  "SAVINGS_TOO_MANY_SOURCES",
  "SAVINGS_TRANSFER_INVALID",
  // Spec 160: the settlement rules (422) and the row of another member (403).
  "SETTLEMENT_ACCOUNT_CURRENCY",
  "SETTLEMENT_ACCOUNT_REQUIRED",
  "SETTLEMENT_CURRENCY_INVALID",
  "SETTLEMENT_DIRECTION_LOCKED",
  "SETTLEMENT_FINANCE_NOT_ALLOWED",
  "SETTLEMENT_LIMIT",
  "SETTLEMENT_LINK_INVALID",
  "SETTLEMENT_NOTHING_TO_WAIVE",
  "SETTLEMENT_ROW_NOT_OWNED",
  "SETTLEMENT_SAME_GROUP",
  "SETTLEMENT_TRAVELER_INVALID",
  "SHARE_AMOUNTS_MISMATCH",
  "SHARE_NO_PARTICIPANTS",
  "SHARE_SPLIT_CONFLICT",
  "SHARE_TARGET_NOT_ALLOWED",
  "SHARE_TRAVELER_INVALID",
  "SPLIT_BULK_LIMIT",
  "SPLIT_GROUP_INVALID",
  "SPLIT_NOT_AVAILABLE",
  "SPLIT_NOT_ENABLED",
  "TRAVELER_DUPLICATED",
  "TRAVELER_NOT_MEMBER",
  "TRAVELERS_REQUIRED",
  "TRIP_CANCELLED_READ_ONLY",
  "TRIP_CHECKLIST_LIMIT",
  "TRIP_CLOSING_NOT_AVAILABLE",
  "TRIP_DATES_INVALID",
  "TRIP_DONE_READ_ONLY",
  "TRIP_ESTIMATE_INVALID",
  "TRIP_HAS_NO_CURRENCY",
  // Spec 164: trip idea rules.
  "TRIP_IDEA_DATES_NOT_ALLOWED",
  "TRIP_IDEA_DURATION_INVALID",
  "TRIP_IDEA_FIELDS_NOT_ALLOWED",
  "TRIP_IDEA_WHEN_INVALID",
  "TRIP_IS_IDEA",
  "TRIP_LINK_NOT_ALLOWED",
  "TRIP_NOT_IN_PROGRESS",
  "TRIP_NOTES_TOO_LONG",
  "TRIP_OWNER_CHANGE_NOT_ALLOWED",
  "TRIP_PACKING_LIMIT",
  "TRIP_PLACES_LIMIT",
  "TRIP_STATUS_NOT_ALLOWED",
  "TRIP_TOO_LONG",
  "USE_CONFIRM_AMOUNT",
  "WALLET_ACCOUNT_ARCHIVED",
  "WALLET_CURRENCY_MISMATCH",
  "WALLET_LIMIT",
  "WALLET_NOT_FOUND",
  "WALLET_OWNER_INVALID",
  // Spec 158: the weather refusals (422): the provider cannot answer, the city is not a candidate, the destination has no city.
  "WEATHER_CITY_INVALID",
  "WEATHER_DESTINATION_INVALID",
  "WEATHER_UNAVAILABLE",
]);

// Spec 143 section 7: the trip rules answer 422 with a code; everything else is the common handling.
function handleTravelApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (
    error instanceof ApiBusinessError &&
    (error.statusCode === 422 ||
      error.statusCode === 409 ||
      error.statusCode === 404 ||
      error.statusCode === 413 ||
      error.statusCode === 403)
  ) {
    const code = error.body?.code;

    // Spec 144: a group linked meanwhile answers 409 `TRIP_LINK_CONFLICT`.
    if (
      typeof code === "string" &&
      (CODES.has(code) || code === "TRIP_LINK_CONFLICT")
    ) {
      throw new TripRefused(code, error.details);
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

export default handleTravelApiError;
