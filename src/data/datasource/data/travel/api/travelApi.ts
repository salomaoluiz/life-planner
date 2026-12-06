import { todayCalendarDate } from "@data/models/financial/calendarDate";
import TripBudgetModel from "@data/models/travel/TripBudgetModel";
import TripDayModel from "@data/models/travel/TripDayModel";
import TripExpenseModel from "@data/models/travel/TripExpenseModel";
import TripModel from "@data/models/travel/TripModel";
import TripReportModel from "@data/models/travel/TripReportModel";
import { TravelDatasource } from "@data/repositories/repos/travel/travelDatasource";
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
  async confirmTransactionAmount({ id, value }) {
    try {
      await api.post(
        `/v1/finance/transactions/${id}/confirm-amount?today=${todayCalendarDate()}`,
        { value },
      );
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - confirmTransactionAmount", id },
        { value },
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
  async deleteTrip(id) {
    try {
      await api.delete(`${BASE}/trips/${id}`);
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - deleteTrip",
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
  async getBudgetMovePreview({ familyId, id }) {
    try {
      const data = await api.get<{ budgetLinesRemoved: number }>(
        `${BASE}/trips/${id}/budget/move-preview${query({ familyId })}`,
      );

      return data.budgetLinesRemoved;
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
  async setTravelMode({ enabled, id }) {
    try {
      await api.put(`${BASE}/trips/${id}/travel-mode`, { enabled });
    } catch (error) {
      return handleTravelApiError(error, {
        datasource: "TravelDatasource - setTravelMode",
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
  async updateTrip({ id, today, ...body }) {
    try {
      const data = await api.patch<{ item: Json }>(
        `${BASE}/trips/${id}${query({ today })}`,
        body,
      );

      return TripModel.toTrip(data.item);
    } catch (error) {
      return handleTravelApiError(
        error,
        { datasource: "TravelDatasource - updateTrip" },
        body,
      );
    }
  },
};
