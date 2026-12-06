import { Datasources } from "@data/datasource";
import { TravelRepository } from "@domain/repositories/travel";

// Reads go straight to the API (React Query caches them); there is no repository cache for trips.
function travelRepositoryImpl(datasources: Datasources): TravelRepository {
  const datasource = datasources.travelDatasource;

  return {
    confirmTransactionAmount: async (params) =>
      datasource.confirmTransactionAmount(params),
    createTrip: async (params) => datasource.createTrip(params),
    deleteTrip: async (id) => datasource.deleteTrip(id),
    deleteTripBudget: async (id) => datasource.deleteTripBudget(id),
    getBudgetMovePreview: async (params) =>
      datasource.getBudgetMovePreview(params),
    getBudgetSuggestions: async (id) => datasource.getBudgetSuggestions(id),
    getCompareCandidates: async (params) =>
      datasource.getCompareCandidates(params),
    getFxRate: async (params) => datasource.getFxRate(params),
    getGuestSuggestions: async (params) =>
      datasource.getGuestSuggestions(params),
    getTravelMode: async () => datasource.getTravelMode(),
    getTrip: async (params) => datasource.getTrip(params),
    getTripBudget: async (params) => datasource.getTripBudget(params),
    getTripCompare: async (params) => datasource.getTripCompare(params),
    getTripDay: async (params) => datasource.getTripDay(params),
    getTripExpenses: async (params) => datasource.getTripExpenses(params),
    getTripLinkCandidates: async (params) =>
      datasource.getTripLinkCandidates(params),
    getTripReport: async (params) => datasource.getTripReport(params),
    getTrips: async (params) => datasource.getTrips(params),
    linkTripRows: async (params) => datasource.linkTripRows(params),
    saveTripBudget: async (params) => datasource.saveTripBudget(params),
    setTravelMode: async (params) => datasource.setTravelMode(params),
    unlinkTripRow: async (params) => datasource.unlinkTripRow(params),
    updateTrip: async (params) => datasource.updateTrip(params),
  };
}

export default travelRepositoryImpl;
