import { Datasources } from "@data/datasource";
import { TravelRepository } from "@domain/repositories/travel";

// Reads go straight to the API (React Query caches them); there is no repository cache for trips.
function travelRepositoryImpl(datasources: Datasources): TravelRepository {
  const datasource = datasources.travelDatasource;

  return {
    createTrip: async (params) => datasource.createTrip(params),
    deleteTrip: async (id) => datasource.deleteTrip(id),
    getGuestSuggestions: async (params) =>
      datasource.getGuestSuggestions(params),
    getTrip: async (params) => datasource.getTrip(params),
    getTripExpenses: async (params) => datasource.getTripExpenses(params),
    getTripLinkCandidates: async (params) =>
      datasource.getTripLinkCandidates(params),
    getTrips: async (params) => datasource.getTrips(params),
    linkTripRows: async (params) => datasource.linkTripRows(params),
    unlinkTripRow: async (params) => datasource.unlinkTripRow(params),
    updateTrip: async (params) => datasource.updateTrip(params),
  };
}

export default travelRepositoryImpl;
