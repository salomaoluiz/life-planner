import { todayCalendarDate } from "@data/models/financial/calendarDate";
import TripAttachmentModel from "@data/models/travel/TripAttachmentModel";
import TripBookingModel from "@data/models/travel/TripBookingModel";
import TripBudgetModel from "@data/models/travel/TripBudgetModel";
import TripCalendarModel from "@data/models/travel/TripCalendarModel";
import TripChecklistModel from "@data/models/travel/TripChecklistModel";
import TripClosingModel from "@data/models/travel/TripClosingModel";
import TripCurrencyModel from "@data/models/travel/TripCurrencyModel";
import TripDayModel from "@data/models/travel/TripDayModel";
import TripExpenseModel from "@data/models/travel/TripExpenseModel";
import TripHomeModel from "@data/models/travel/TripHomeModel";
import TripItineraryModel from "@data/models/travel/TripItineraryModel";
import TripModel from "@data/models/travel/TripModel";
import TripNoticeModel from "@data/models/travel/TripNoticeModel";
import TripPackingModel from "@data/models/travel/TripPackingModel";
import TripPlaceModel from "@data/models/travel/TripPlaceModel";
import TripReportModel from "@data/models/travel/TripReportModel";
import TripSavingsModel from "@data/models/travel/TripSavingsModel";
import TripSettlementModel from "@data/models/travel/TripSettlementModel";
import TripSplitModel from "@data/models/travel/TripSplitModel";
import TripWeatherModel from "@data/models/travel/TripWeatherModel";
import { TravelDatasource } from "@data/repositories/repos/travel/travelDatasource";
import {
  ApiBusinessError,
  ConfirmItemsInvalid,
  TravelerHasShares,
  TripHasDatedData,
} from "@domain/entities/errors";
import { ConfirmErrorCode } from "@domain/entities/travel/TripClosingEntities";
import { api } from "@infrastructure/api";

import handleTravelApiError from "./travelApiError";

type Json = Record<string, unknown>;

const BASE = "/v1/travel";

function query(values: Record<string, string | undefined>): string {
  const pairs = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`);

  return pairs.length > 0 ? `?${pairs.join("&")}` : "";
}

// Spec 143 section 7. The `today` of a write rides in the query: it only shapes the status suggestion.
export const travelApi: TravelDatasource = {
  async applyChecklistTemplates({ tripId, ...body }) {
    try {
      return TripChecklistModel.toApply(
        await api.post<Json>(`${BASE}/trips/${tripId}/checklist/apply`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - applyChecklistTemplates", tripId },
        body,
      );
    }
  },
  async applyPackingTemplates({ tripId, ...body }) {
    try {
      return TripPackingModel.toApply(
        await api.post<Json>(`${BASE}/trips/${tripId}/packing/apply`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - applyPackingTemplates", tripId },
        body,
      );
    }
  },
  async bulkTripShares({ id, ...body }) {
    try {
      return TripSplitModel.toBulk(
        await api.post<Json>(`${BASE}/trips/${id}/split/shares/bulk`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - bulkTripShares", id },
        body,
      );
    }
  },
  async clearChecklistItemDone(id) {
    try {
      const data = await api.delete<{ item: Json }>(
        `${BASE}/checklist-items/${id}/done`,
      );

      return TripChecklistModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - clearChecklistItemDone",
        id,
      });
    }
  },
  async clearPackingItemPacked(id) {
    try {
      const data = await api.delete<{ item: Json }>(
        `${BASE}/packing-items/${id}/packed`,
      );

      return TripPackingModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - clearPackingItemPacked",
        id,
      });
    }
  },
  async clearPlaceVisit(id) {
    try {
      const data = await api.delete<{ item: Json }>(
        `${BASE}/places/${id}/visit`,
      );

      return TripPlaceModel.toPlace(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - clearPlaceVisit",
      });
    }
  },
  async clearSavingsTransfer(id) {
    try {
      await api.delete(`${BASE}/trips/${id}/savings-goal/transfer`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - clearSavingsTransfer",
        id,
      });
    }
  },
  async confirmEstimatedAmounts(params) {
    try {
      return TripClosingModel.toConfirmed(
        await api.post<Json>(
          "/v1/finance/transactions/confirm-amounts",
          params as unknown as Json,
        ),
      );
    } catch (error) {
      if (
        error instanceof ApiBusinessError &&
        error.statusCode === 422 &&
        error.body?.code === "CONFIRM_ITEMS_INVALID"
      ) {
        throw new ConfirmItemsInvalid(
          (error.body.errors as { code: ConfirmErrorCode; id: string }[]) ?? [],
        );
      }

      return handleTravelApiError(error, {
        datasource: "TravelDatasource - confirmEstimatedAmounts",
      });
    }
  },
  async confirmTransactionAmount({ id, iofAmount, value }) {
    try {
      await api.post(
        `/v1/finance/transactions/${id}/confirm-amount?today=${todayCalendarDate()}`,
        iofAmount === undefined ? { value } : { iofAmount, value },
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - confirmTransactionAmount", id },
        { value },
      );
    }
  },
  async countCash({ accountId, id, today, ...params }) {
    try {
      return TripCurrencyModel.toCount(
        await api.post<Json>(
          `${BASE}/trips/${id}/wallets/${accountId}/count${query({ today })}`,
          params,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - countCash", id },
        params,
      );
    }
  },
  async createChecklistItems({ tripId, ...body }) {
    try {
      const data = await api.post<{ items: Json[] }>(
        `${BASE}/trips/${tripId}/checklist/items`,
        body,
      );

      return { items: TripChecklistModel.toItems(data.items) };
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createChecklistItems", tripId },
        body,
      );
    }
  },
  async createChecklistTemplate(params) {
    try {
      const data = await api.post<{ template: Json }>(
        `${BASE}/checklist-templates`,
        params,
      );

      return TripChecklistModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createChecklistTemplate" },
        { ...params },
      );
    }
  },
  async createGuestExpense({ tripId, ...body }) {
    try {
      return TripSplitModel.toGuest(
        await api.post<Json>(`${BASE}/trips/${tripId}/guest-expenses`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createGuestExpense", tripId },
        body,
      );
    }
  },
  async createItineraryItem({ tripId, ...body }) {
    try {
      return TripItineraryModel.toWrite(
        await api.post<Json>(`${BASE}/trips/${tripId}/itinerary/items`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createItineraryItem", tripId },
        body,
      );
    }
  },
  async createPackingItems({ tripId, ...body }) {
    try {
      const data = await api.post<{ items: Json[] }>(
        `${BASE}/trips/${tripId}/packing/items`,
        body,
      );

      return { items: TripPackingModel.toItems(data.items) };
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createPackingItems", tripId },
        body,
      );
    }
  },
  async createPackingTemplate(params) {
    try {
      const data = await api.post<{ template: Json }>(
        `${BASE}/packing-templates`,
        params,
      );

      return TripPackingModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createPackingTemplate" },
        { ...params },
      );
    }
  },
  async createPlaceCategory({ swatch, ...params }) {
    try {
      const data = await api.post<{ item: Json }>(`${BASE}/place-categories`, {
        ...params,
        color: swatch,
      });

      return TripPlaceModel.toCategory(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createPlaceCategory" },
        { ...params },
      );
    }
  },
  async createTrip({ today, ...body }) {
    try {
      const data = await api.post<{ item: Json }>(
        `${BASE}/trips${query({ today })}`,
        body,
      );

      return TripModel.toTrip(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createTrip" },
        body,
      );
    }
  },
  async createTripBooking({ tripId, ...body }) {
    try {
      return TripBookingModel.toWrite(
        await api.post<Json>(`${BASE}/trips/${tripId}/bookings`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createTripBooking", tripId },
        body,
      );
    }
  },
  async createTripCalendarFeed({ tripId, ...body }) {
    try {
      const data = await api.post<Json>(
        `${BASE}/trips/${tripId}/calendar-feed`,
        body,
      );

      return TripCalendarModel.toFeed(data.feed as Json);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - createTripCalendarFeed",
        tripId,
      });
    }
  },
  async createTripPlace({ tripId, ...body }) {
    try {
      return TripPlaceModel.toWrite(
        await api.post<Json>(`${BASE}/trips/${tripId}/places`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createTripPlace", tripId },
        body,
      );
    }
  },
  async createTripSettlement({ tripId, ...body }) {
    try {
      return TripSplitModel.toSettlementWrite(
        await api.post<Json>(`${BASE}/trips/${tripId}/settlements`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createTripSettlement", tripId },
        body,
      );
    }
  },
  async createWallet({ id, today, ...params }) {
    try {
      return TripCurrencyModel.toView(
        await api.post<Json>(
          `${BASE}/trips/${id}/wallets${query({ today })}`,
          params,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - createWallet", id },
        params,
      );
    }
  },
  async deleteBookingAttachment(id) {
    try {
      await api.delete(`${BASE}/attachments/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteBookingAttachment",
        id,
      });
    }
  },
  async deleteChecklistItem(id) {
    try {
      await api.delete(`${BASE}/checklist-items/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteChecklistItem",
        id,
      });
    }
  },
  async deleteChecklistTemplate(id) {
    try {
      await api.delete(`${BASE}/checklist-templates/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteChecklistTemplate",
        id,
      });
    }
  },
  async deleteCurrencyPlan(id) {
    try {
      await api.delete(`${BASE}/trips/${id}/currency/plan`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteCurrencyPlan",
        id,
      });
    }
  },
  async deleteGuestExpense(id) {
    try {
      await api.delete(`${BASE}/guest-expenses/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteGuestExpense",
        id,
      });
    }
  },
  async deleteItineraryItem(id) {
    try {
      await api.delete(`${BASE}/itinerary-items/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteItineraryItem",
      });
    }
  },
  async deletePackingItem(id) {
    try {
      await api.delete(`${BASE}/packing-items/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deletePackingItem",
        id,
      });
    }
  },
  async deletePackingTemplate(id) {
    try {
      await api.delete(`${BASE}/packing-templates/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deletePackingTemplate",
        id,
      });
    }
  },
  async deletePlaceCategory(id) {
    try {
      await api.delete(`${BASE}/place-categories/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deletePlaceCategory",
      });
    }
  },
  async deleteSavingsGoal(id) {
    try {
      await api.delete(`${BASE}/trips/${id}/savings-goal`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteSavingsGoal",
        id,
      });
    }
  },
  async deleteTrip(id) {
    try {
      await api.delete(`${BASE}/trips/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTrip",
      });
    }
  },
  async deleteTripBooking(id) {
    try {
      await api.delete(`${BASE}/bookings/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripBooking",
        id,
      });
    }
  },
  async deleteTripBudget(id) {
    try {
      await api.delete(`${BASE}/trips/${id}/budget`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripBudget",
      });
    }
  },
  async deleteTripCalendarFeed(tripId) {
    try {
      await api.delete(`${BASE}/trips/${tripId}/calendar-feed`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripCalendarFeed",
        tripId,
      });
    }
  },
  async deleteTripPlace(id) {
    try {
      await api.delete(`${BASE}/places/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripPlace",
      });
    }
  },
  async deleteTripSettlement(id) {
    try {
      await api.delete(`${BASE}/settlements/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripSettlement",
        id,
      });
    }
  },
  async deleteTripShare({ id, target }) {
    try {
      await api.delete(
        `${BASE}/trips/${id}/split/shares${query({ id: target.id, kind: target.kind })}`,
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTripShare",
        id,
      });
    }
  },
  async dismissTripFromHome({ id }) {
    try {
      await api.put(`${BASE}/trips/${id}/home-dismissal`, {});
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - dismissTripFromHome",
        id,
      });
    }
  },
  async downloadBookingCalendar({ id, locale }) {
    try {
      const { filename, text } = await api.getText(
        `${BASE}/bookings/${id}/calendar.ics${query({ locale })}`,
      );

      return { filename: filename ?? "booking.ics", text };
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - downloadBookingCalendar",
        id,
      });
    }
  },
  async downloadTripCalendar({
    includeItinerary,
    includeTrip,
    locale,
    tripId,
  }) {
    try {
      const { filename, text } = await api.getText(
        `${BASE}/trips/${tripId}/calendar.ics${query({
          itinerary: String(includeItinerary),
          locale,
          trip: String(includeTrip),
        })}`,
      );

      return { filename: filename ?? "trip.ics", text };
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - downloadTripCalendar",
        tripId,
      });
    }
  },
  async exchangeBack({ id, today, ...params }) {
    try {
      return TripCurrencyModel.toView(
        await api.post<Json>(
          `${BASE}/trips/${id}/currency/exchange-back${query({ today })}`,
          params,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - exchangeBack", id },
        params,
      );
    }
  },
  async getBookingAttachments(bookingId) {
    try {
      return TripAttachmentModel.toAttachments(
        await api.get<Json>(`${BASE}/bookings/${bookingId}/attachments`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getBookingAttachments",
        id: bookingId,
      });
    }
  },
  async getBookingCandidates({ id, q, source }) {
    try {
      return TripBookingModel.toCandidates(
        await api.get<Json>(
          `${BASE}/bookings/${id}/link-candidates${query({ q, source })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getBookingCandidates",
        id,
      });
    }
  },
  async getBudgetMovePreview({ familyId, id }) {
    try {
      const data = await api.get<{
        budgetLinesRemoved: number;
        savingsSourcesRemoved?: number;
        savingsTransferUnlinked?: boolean;
      }>(`${BASE}/trips/${id}/budget/move-preview${query({ familyId })}`);

      return {
        budgetLinesRemoved: data.budgetLinesRemoved,
        savingsSourcesRemoved: data.savingsSourcesRemoved ?? 0,
        savingsTransferUnlinked: data.savingsTransferUnlinked === true,
      };
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getBudgetMovePreview",
      });
    }
  },
  async getBudgetSuggestions(id) {
    try {
      return TripBudgetModel.toSuggestions(
        await api.get<Json>(`${BASE}/trips/${id}/budget/suggestions`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getBudgetSuggestions",
      });
    }
  },
  async getChecklistTemplate(id) {
    try {
      return TripChecklistModel.toTemplateRead(
        await api.get<Json>(`${BASE}/checklist-templates/${id}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getChecklistTemplate",
        id,
      });
    }
  },
  async getChecklistTemplates(locale) {
    try {
      return TripChecklistModel.toTemplates(
        await api.get<Json>(`${BASE}/checklist-templates${query({ locale })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getChecklistTemplates",
      });
    }
  },
  async getCityCandidates({ destinationId, id, q }) {
    try {
      return TripWeatherModel.toCandidates(
        await api.get<Json>(
          `${BASE}/trips/${id}/destinations/${destinationId}/city-candidates${query({ q })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getCityCandidates",
        id,
      });
    }
  },
  async getClosing({ id, today }) {
    try {
      return TripClosingModel.toView(
        await api.get<Json>(`${BASE}/trips/${id}/closing${query({ today })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getClosing",
        id,
      });
    }
  },
  async getClosingGroup({ id, key, today }) {
    try {
      return TripClosingModel.toGroupRows(
        await api.get<Json>(
          `${BASE}/trips/${id}/closing/groups/${encodeURIComponent(key)}${query({ today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getClosingGroup",
        id,
      });
    }
  },
  async getCompareCandidates({ cursor }) {
    try {
      return TripReportModel.toCandidates(
        await api.get<Json>(`${BASE}/compare/candidates${query({ cursor })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getCompareCandidates",
      });
    }
  },
  async getCurrency({ id, today }) {
    try {
      return TripCurrencyModel.toView(
        await api.get<Json>(`${BASE}/trips/${id}/currency${query({ today })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getCurrency",
        id,
      });
    }
  },
  async getFxRate({ currency, date }) {
    try {
      return TripExpenseModel.toFxRate(
        await api.get<Json>(
          `/v1/finance/fx-rates${query({ currency, date, today: todayCalendarDate() })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getFxRate",
      });
    }
  },
  async getGuestSuggestions({ ownerId, q }) {
    try {
      const data = await api.get<{ items: string[] }>(
        `${BASE}/guest-suggestions${query({ ownerId, q })}`,
      );

      return data.items;
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getGuestSuggestions",
      });
    }
  },
  async getHomeTrips({ ownerIds, today }) {
    try {
      return TripHomeModel.toHome(
        await api.get<Json>(
          `${BASE}/home${query({
            ownerIds: ownerIds.length > 0 ? ownerIds.join(",") : undefined,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getHomeTrips",
      });
    }
  },
  async getItinerary({ id, today }) {
    try {
      return TripItineraryModel.toItinerary(
        await api.get<Json>(`${BASE}/trips/${id}/itinerary${query({ today })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getItinerary",
        id,
      });
    }
  },
  async getItinerarySummary({ id, today }) {
    try {
      return TripItineraryModel.toSummary(
        await api.get<Json>(
          `${BASE}/trips/${id}/itinerary${query({ summary: "true", today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getItinerarySummary",
        id,
      });
    }
  },
  async getPackingTemplate(id) {
    try {
      return TripPackingModel.toTemplateRead(
        await api.get<Json>(`${BASE}/packing-templates/${id}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getPackingTemplate",
        id,
      });
    }
  },
  async getPackingTemplates(locale) {
    try {
      return TripPackingModel.toTemplates(
        await api.get<Json>(`${BASE}/packing-templates${query({ locale })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getPackingTemplates",
      });
    }
  },
  async getPlaceCategories({ ownerId, ownerType }) {
    try {
      return TripPlaceModel.toCategories(
        await api.get<Json>(
          `${BASE}/place-categories${query({ ownerId, ownerType })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getPlaceCategories",
      });
    }
  },
  async getSavingsCandidates({ id, today }) {
    try {
      return TripSavingsModel.toCandidates(
        await api.get<Json>(
          `${BASE}/trips/${id}/savings-goal/source-candidates${query({ today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getSavingsCandidates",
        id,
      });
    }
  },
  async getSavingsGoal({ id, today }) {
    try {
      return TripSavingsModel.toResult(
        await api.get<Json>(
          `${BASE}/trips/${id}/savings-goal${query({ today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getSavingsGoal",
        id,
      });
    }
  },
  async getSettlementCandidates({ currency, date, direction, id }) {
    try {
      return TripSettlementModel.toCandidates(
        await api.get<Json>(
          `${BASE}/trips/${id}/settlements/link-candidates${query({ currency, date, direction })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getSettlementCandidates",
        id,
      });
    }
  },
  async getSplitItems({ cursor, id, state }) {
    try {
      return TripSplitModel.toItems(
        await api.get<Json>(
          `${BASE}/trips/${id}/split/items${query({ cursor, state })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getSplitItems",
        id,
      });
    }
  },
  async getTravelMode() {
    try {
      return TripModel.toTravelMode(await api.get<Json>(`${BASE}/travel-mode`));
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTravelMode",
      });
    }
  },
  async getTrip({ id, today }) {
    try {
      const data = await api.get<{ item: Json }>(
        `${BASE}/trips/${id}${query({ today })}`,
      );

      return TripModel.toTrip(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTrip",
      });
    }
  },
  async getTripBooking(id) {
    try {
      return TripBookingModel.toDetail(
        await api.get<Json>(`${BASE}/bookings/${id}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripBooking",
        id,
      });
    }
  },
  async getTripBookings({ id, kind, status, summary, today }) {
    try {
      return TripBookingModel.toPage(
        await api.get<Json>(
          `${BASE}/trips/${id}/bookings${query({
            kind,
            status,
            summary: summary ? "true" : undefined,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripBookings",
        id,
      });
    }
  },
  async getTripBudget({ id, today }) {
    try {
      return TripBudgetModel.toResult(
        await api.get<Json>(`${BASE}/trips/${id}/budget${query({ today })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripBudget",
      });
    }
  },
  async getTripCalendarFeed(tripId) {
    try {
      return TripCalendarModel.toState(
        await api.get<Json>(`${BASE}/trips/${tripId}/calendar-feed`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripCalendarFeed",
        tripId,
      });
    }
  },
  async getTripChecklist({ summary, today, tripId }) {
    try {
      return TripChecklistModel.toChecklist(
        await api.get<Json>(
          `${BASE}/trips/${tripId}/checklist${query({
            summary: summary ? "true" : undefined,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripChecklist",
        tripId,
      });
    }
  },
  async getTripCompare({ ids, today }) {
    try {
      return TripReportModel.toCompare(
        await api.get<Json>(
          `${BASE}/compare${query({ ids: ids.join(","), today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripCompare",
      });
    }
  },
  async getTripDay({ id, summary, today }) {
    try {
      return TripDayModel.toTripDay(
        await api.get<Json>(
          `${BASE}/trips/${id}/day${query({
            summary: summary ? "true" : undefined,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripDay",
      });
    }
  },
  async getTripExpenses({
    budgetLineId,
    cursor,
    date,
    estimated,
    id,
    phase,
    today,
  }) {
    try {
      return TripExpenseModel.toExpensesPage(
        await api.get<Json>(
          `${BASE}/trips/${id}/expenses${query({
            budgetLineId,
            cursor,
            date,
            estimated: estimated ? "true" : undefined,
            phase,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripExpenses",
      });
    }
  },
  async getTripLinkCandidates({ cursor, from, id, q, source, to }) {
    try {
      return TripExpenseModel.toCandidatesPage(
        await api.get<Json>(
          `${BASE}/trips/${id}/link-candidates${query({
            cursor,
            from,
            q,
            source,
            to,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripLinkCandidates",
      });
    }
  },
  async getTripNotices(tripId) {
    try {
      return TripNoticeModel.toNotices(
        await api.get<Json>(`${BASE}/trips/${tripId}/notices`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripNotices",
        tripId,
      });
    }
  },
  async getTripPacking({ summary, tripId }) {
    try {
      return TripPackingModel.toPacking(
        await api.get<Json>(
          `${BASE}/trips/${tripId}/packing${query({
            summary: summary ? "true" : undefined,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripPacking",
        tripId,
      });
    }
  },
  async getTripPlaces({ id, summary, today }) {
    try {
      return TripPlaceModel.toPage(
        await api.get<Json>(
          `${BASE}/trips/${id}/places${query({
            summary: summary ? "true" : undefined,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripPlaces",
        id,
      });
    }
  },
  async getTripReport({ id, today }) {
    try {
      return TripReportModel.toReport(
        await api.get<Json>(`${BASE}/trips/${id}/report${query({ today })}`),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripReport",
      });
    }
  },
  async getTrips({ cursor, group, includeCancelled, ownerId, today }) {
    try {
      return TripModel.toPage(
        await api.get<Json>(
          `${BASE}/trips${query({
            cursor,
            group,
            includeCancelled: includeCancelled ? "true" : undefined,
            ownerId,
            today,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTrips",
      });
    }
  },
  async getTripSettlements({ cursor, id, travelerId }) {
    try {
      return TripSettlementModel.toPage(
        await api.get<Json>(
          `${BASE}/trips/${id}/settlements${query({ cursor, travelerId })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripSettlements",
        id,
      });
    }
  },
  async getTripSplit({ id, summary }) {
    try {
      return TripSplitModel.toSplit(
        await api.get<Json>(
          `${BASE}/trips/${id}/split${query({ summary: summary ? "true" : undefined })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripSplit",
        id,
      });
    }
  },
  async getTripWeather({ destinationId, id }) {
    try {
      return TripWeatherModel.toWeather(
        await api.get<Json>(
          `${BASE}/trips/${id}/weather${query({ destinationId })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getTripWeather",
        id,
      });
    }
  },
  async getVisitedPlaces({ categoryKey, cursor, minRating, q, recommended }) {
    try {
      return TripPlaceModel.toVisitedPage(
        await api.get<Json>(
          `${BASE}/visited-places${query({
            categoryKey,
            cursor,
            minRating: minRating ? String(minRating) : undefined,
            q: q === "" ? undefined : q,
            recommended: recommended ? "true" : undefined,
          })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getVisitedPlaces",
      });
    }
  },
  async getWalletCandidates({ id, today }) {
    try {
      return TripCurrencyModel.toCandidates(
        await api.get<Json>(
          `${BASE}/trips/${id}/wallets/candidates${query({ today })}`,
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - getWalletCandidates",
        id,
      });
    }
  },
  async linkBookingAttachment({ disposition, id }) {
    try {
      return TripAttachmentModel.toLink(
        await api.post<Json>(`${BASE}/attachments/${id}/link`, {
          disposition,
          variant: "original",
        }),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - linkBookingAttachment",
        id,
      });
    }
  },
  async linkBookingRows({ id, items }) {
    try {
      const data = await api.post<{ addedToTrip: number; linked: number }>(
        `${BASE}/bookings/${id}/links`,
        { items },
      );

      return { addedToTrip: data.addedToTrip, linked: data.linked };
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - linkBookingRows",
        id,
      });
    }
  },
  async linkTripRows({ id, items }) {
    try {
      const data = await api.post<{ linked: number }>(
        `${BASE}/trips/${id}/links`,
        { items },
      );

      return data.linked;
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - linkTripRows" },
        { items },
      );
    }
  },
  async markWallet({ accountId, id, openingRate, today }) {
    const body = openingRate === undefined ? {} : { openingRate };

    try {
      return TripCurrencyModel.toView(
        await api.put<Json>(
          `${BASE}/trips/${id}/wallets/${accountId}${query({ today })}`,
          body,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - markWallet", id },
        body,
      );
    }
  },
  async registerPurchase({ id, today, ...params }) {
    try {
      return TripCurrencyModel.toView(
        await api.post<Json>(
          `${BASE}/trips/${id}/currency/purchases${query({ today })}`,
          params,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - registerPurchase", id },
        params,
      );
    }
  },
  async renameBookingAttachment({ id, name }) {
    try {
      const data = await api.patch<Json>(`${BASE}/attachments/${id}`, { name });

      return TripAttachmentModel.toAttachment(data.item as Json);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - renameBookingAttachment",
        id,
      });
    }
  },
  async renamePackingCategory({ tripId, ...body }) {
    try {
      const data = await api.patch<{ updated: number }>(
        `${BASE}/trips/${tripId}/packing/categories`,
        body,
      );

      return { updated: data.updated };
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - renamePackingCategory", tripId },
        body,
      );
    }
  },
  async reorderBookingAttachments({ bookingId, ids }) {
    try {
      await api.put(`${BASE}/bookings/${bookingId}/attachments/order`, { ids });
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - reorderBookingAttachments",
        id: bookingId,
      });
    }
  },
  async reorderItineraryDay({ date, tripId, ...body }) {
    try {
      return TripItineraryModel.toDay(
        await api.put<Json>(
          `${BASE}/trips/${tripId}/itinerary/days/${date}/order`,
          body,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - reorderItineraryDay", tripId },
        body,
      );
    }
  },
  async rotateTripCalendarFeed(tripId) {
    try {
      const data = await api.post<Json>(
        `${BASE}/trips/${tripId}/calendar-feed/rotate`,
      );

      return TripCalendarModel.toFeed(data.feed as Json);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - rotateTripCalendarFeed",
        tripId,
      });
    }
  },
  async saveCurrencyPlan({ id, today, ...params }) {
    try {
      return TripCurrencyModel.toView(
        await api.put<Json>(
          `${BASE}/trips/${id}/currency/plan${query({ today })}`,
          params,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - saveCurrencyPlan", id },
        params,
      );
    }
  },
  async saveSavingsGoal({ id, today, ...params }) {
    const body = TripSavingsModel.toSaveBody(params);

    try {
      return TripSavingsModel.toResult(
        await api.put<Json>(
          `${BASE}/trips/${id}/savings-goal${query({ today })}`,
          body,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - saveSavingsGoal", id },
        body,
      );
    }
  },
  async saveTripBudget({ id, lines, otherAmount, otherInDaily, today }) {
    const body = TripBudgetModel.toSaveBody(lines, otherAmount, otherInDaily);

    try {
      return TripBudgetModel.toResult(
        await api.put<Json>(
          `${BASE}/trips/${id}/budget${query({ today })}`,
          body,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - saveTripBudget", id },
        body,
      );
    }
  },
  async saveTripChecklistAsTemplate({ tripId, ...body }) {
    try {
      const data = await api.post<{ template: Json }>(
        `${BASE}/trips/${tripId}/checklist/save-as-template`,
        body,
      );

      return TripChecklistModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        {
          datasource: "TravelDatasource - saveTripChecklistAsTemplate",
          tripId,
        },
        body,
      );
    }
  },
  async saveTripPackingAsTemplate({ tripId, ...body }) {
    try {
      const data = await api.post<{ template: Json }>(
        `${BASE}/trips/${tripId}/packing/save-as-template`,
        body,
      );

      return TripPackingModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - saveTripPackingAsTemplate", tripId },
        body,
      );
    }
  },
  async setChecklistItemDone(id) {
    try {
      const data = await api.put<{ item: Json }>(
        `${BASE}/checklist-items/${id}/done`,
        {},
      );

      return TripChecklistModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setChecklistItemDone",
        id,
      });
    }
  },
  async setClosingPreference(iofBp) {
    try {
      await api.put(`${BASE}/closing-preferences`, { iofBp });
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setClosingPreference",
      });
    }
  },
  async setDestinationCity({ destinationId, id, q, sourceId }) {
    try {
      return TripWeatherModel.toDestination(
        await api.put<Json>(
          `${BASE}/trips/${id}/destinations/${destinationId}/city`,
          { q, sourceId },
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setDestinationCity",
        id,
      });
    }
  },
  async setItineraryDay({ date, tripId, ...body }) {
    try {
      return TripItineraryModel.toSavedDay(
        await api.put<Json>(
          `${BASE}/trips/${tripId}/itinerary/days/${date}`,
          body,
        ),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - setItineraryDay", tripId },
        body,
      );
    }
  },
  async setLeftoverKept({ accountId, id, kept, today }) {
    try {
      const path = `${BASE}/trips/${id}/wallets/${accountId}/leftover-kept${query({ today })}`;

      return TripClosingModel.toView(
        kept ? await api.put<Json>(path, {}) : await api.delete<Json>(path),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setLeftoverKept",
        id,
      });
    }
  },
  async setPackingItemPacked(id) {
    try {
      const data = await api.put<{ item: Json }>(
        `${BASE}/packing-items/${id}/packed`,
        {},
      );

      return TripPackingModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setPackingItemPacked",
        id,
      });
    }
  },
  async setPlaceVisit({ id, ...body }) {
    try {
      const data = await api.put<{ item: Json }>(
        `${BASE}/places/${id}/visit`,
        body,
      );

      return TripPlaceModel.toPlace(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - setPlaceVisit", id },
        body,
      );
    }
  },
  async setSavingsTransfer({ id, recurrenceId, today }) {
    try {
      return TripSavingsModel.toResult(
        await api.put<Json>(
          `${BASE}/trips/${id}/savings-goal/transfer${query({ today })}`,
          { recurrenceId },
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setSavingsTransfer",
        id,
      });
    }
  },
  async setSplitGroups({ id, ...body }) {
    try {
      return TripSplitModel.toSplit(
        await api.put<Json>(`${BASE}/trips/${id}/split/groups`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - setSplitGroups", id },
        body,
      );
    }
  },
  async setSplitSettings({ id, ...body }) {
    try {
      return TripSplitModel.toSplit(
        await api.put<Json>(`${BASE}/trips/${id}/split/settings`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - setSplitSettings", id },
        body,
      );
    }
  },
  async setTravelMode({ enabled, id }) {
    try {
      await api.put(`${BASE}/trips/${id}/travel-mode`, { enabled });
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setTravelMode",
      });
    }
  },
  async setTripNoticesMuted({ id, muted }) {
    try {
      return TripNoticeModel.toNotices(
        await api.put<Json>(`${BASE}/trips/${id}/notices`, { muted }),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setTripNoticesMuted",
        id,
      });
    }
  },
  async setTripShare({ id, ...body }) {
    try {
      return TripSplitModel.toShare(
        await api.put<Json>(`${BASE}/trips/${id}/split/shares`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - setTripShare", id },
        body,
      );
    }
  },
  async unlinkBookingRow({ groupId, groupType, id }) {
    try {
      await api.delete(`${BASE}/bookings/${id}/links/${groupType}/${groupId}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - unlinkBookingRow",
        id,
      });
    }
  },
  async unlinkTripRow({ id, rowId, scope }) {
    try {
      await api.delete(`${BASE}/trips/${id}/links/${rowId}${query({ scope })}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - unlinkTripRow",
      });
    }
  },
  async unmarkWallet({ accountId, id }) {
    try {
      await api.delete(`${BASE}/trips/${id}/wallets/${accountId}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - unmarkWallet",
        id,
      });
    }
  },
  async unpackTripItems({ tripId, ...body }) {
    try {
      const data = await api.post<{ unpacked: number }>(
        `${BASE}/trips/${tripId}/packing/unpack`,
        body,
      );

      return { unpacked: data.unpacked };
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - unpackTripItems", tripId },
        body,
      );
    }
  },
  async updateChecklistItem({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/checklist-items/${id}`,
        body,
      );

      return TripChecklistModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateChecklistItem", id },
        body,
      );
    }
  },
  async updateChecklistTemplate({ id, ...body }) {
    try {
      const data = await api.patch<{ template: Json }>(
        `${BASE}/checklist-templates/${id}`,
        body,
      );

      return TripChecklistModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateChecklistTemplate", id },
        body,
      );
    }
  },
  async updateGuestExpense({ id, ...body }) {
    try {
      return TripSplitModel.toGuest(
        await api.patch<Json>(`${BASE}/guest-expenses/${id}`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateGuestExpense", id },
        body,
      );
    }
  },
  async updateItineraryItem({ id, ...body }) {
    try {
      return TripItineraryModel.toWriteMove(
        await api.patch<Json>(`${BASE}/itinerary-items/${id}`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateItineraryItem", id },
        body,
      );
    }
  },
  async updatePackingItem({ id, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/packing-items/${id}`,
        body,
      );

      return TripPackingModel.toItem(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updatePackingItem", id },
        body,
      );
    }
  },
  async updatePackingTemplate({ id, ...body }) {
    try {
      const data = await api.patch<{ template: Json }>(
        `${BASE}/packing-templates/${id}`,
        body,
      );

      return TripPackingModel.toTemplate(data.template);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updatePackingTemplate", id },
        body,
      );
    }
  },
  async updatePlaceCategory({ id, swatch, ...rest }) {
    const body = {
      ...rest,
      ...(swatch === undefined ? {} : { color: swatch }),
    };

    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/place-categories/${id}`,
        body,
      );

      return TripPlaceModel.toCategory(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updatePlaceCategory", id },
        body,
      );
    }
  },
  async updateTrip({ id, today, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/trips/${id}${query({ today })}`,
        body,
      );

      return TripModel.toTrip(data.item);
    } catch (error) {
      // Spec 159 FR 27: the travelers being removed are in the split (the form asks to redistribute).
      if (
        error instanceof ApiBusinessError &&
        error.statusCode === 409 &&
        error.body?.code === "TRAVELER_HAS_SHARES"
      ) {
        throw new TravelerHasShares(TripSplitModel.toConflicts(error.body));
      }
      // Spec 164 FR 18: a trip with dated data cannot go back to an idea.
      if (
        error instanceof ApiBusinessError &&
        error.statusCode === 409 &&
        error.body?.code === "TRIP_HAS_DATED_DATA"
      ) {
        throw new TripHasDatedData(TripModel.toBlockers(error.body));
      }

      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateTrip" },
        body,
      );
    }
  },
  async updateTripBooking({ id, ...body }) {
    try {
      return TripBookingModel.toWrite(
        await api.patch<Json>(`${BASE}/bookings/${id}`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateTripBooking", id },
        body,
      );
    }
  },
  async updateTripCalendarFeed({ tripId, ...body }) {
    try {
      const data = await api.patch<Json>(
        `${BASE}/trips/${tripId}/calendar-feed`,
        body,
      );

      return TripCalendarModel.toFeed(data.feed as Json);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - updateTripCalendarFeed",
        tripId,
      });
    }
  },
  async updateTripPlace({ id, ...body }) {
    try {
      return TripPlaceModel.toWrite(
        await api.patch<Json>(`${BASE}/places/${id}`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateTripPlace", id },
        body,
      );
    }
  },
  async updateTripSettlement({ id, ...body }) {
    try {
      return TripSplitModel.toSettlementWrite(
        await api.patch<Json>(`${BASE}/settlements/${id}`, body),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateTripSettlement", id },
        body,
      );
    }
  },
  async uploadBookingAttachment({ bookingId, file, name, onProgress, signal }) {
    try {
      return TripAttachmentModel.toWrite(
        await api.upload<Json>(
          `${BASE}/bookings/${bookingId}/attachments`,
          file as Parameters<typeof api.upload>[1],
          { fields: name ? { name } : undefined, onProgress, signal },
        ),
      );
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - uploadBookingAttachment",
        id: bookingId,
      });
    }
  },
  async waiveTripDebt({ group, id }) {
    try {
      return TripSplitModel.toSettlementWaive(
        await api.post<Json>(`${BASE}/trips/${id}/settlements/waive`, {
          group,
        }),
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - waiveTripDebt", id },
        { group },
      );
    }
  },
};
