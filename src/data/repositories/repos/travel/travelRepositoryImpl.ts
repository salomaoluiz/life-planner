import { Datasources } from "@data/datasource";
import { TravelRepository } from "@domain/repositories/travel";

// Reads go straight to the API (React Query caches them); there is no repository cache for trips.
function travelRepositoryImpl(datasources: Datasources): TravelRepository {
  const datasource = datasources.travelDatasource;

  return {
    clearPlaceVisit: async (id) => datasource.clearPlaceVisit(id),
    confirmTransactionAmount: async (params) =>
      datasource.confirmTransactionAmount(params),
    createItineraryItem: async (params) =>
      datasource.createItineraryItem(params),
    createPlaceCategory: async (params) =>
      datasource.createPlaceCategory(params),
    createTrip: async (params) => datasource.createTrip(params),
    createTripBooking: async (params) => datasource.createTripBooking(params),
    createTripCalendarFeed: async (params) =>
      datasource.createTripCalendarFeed(params),
    createTripPlace: async (params) => datasource.createTripPlace(params),
    deleteBookingAttachment: async (id) =>
      datasource.deleteBookingAttachment(id),
    deleteItineraryItem: async (params) =>
      datasource.deleteItineraryItem(params),
    deletePlaceCategory: async (id) => datasource.deletePlaceCategory(id),
    deleteTrip: async (id) => datasource.deleteTrip(id),
    deleteTripBooking: async (id) => datasource.deleteTripBooking(id),
    deleteTripBudget: async (id) => datasource.deleteTripBudget(id),
    deleteTripCalendarFeed: async (tripId) =>
      datasource.deleteTripCalendarFeed(tripId),
    deleteTripPlace: async (id) => datasource.deleteTripPlace(id),
    dismissTripFromHome: async (params) =>
      datasource.dismissTripFromHome(params),
    downloadBookingCalendar: async (params) =>
      datasource.downloadBookingCalendar(params),
    downloadTripCalendar: async (params) =>
      datasource.downloadTripCalendar(params),
    getBookingAttachments: async (id) => datasource.getBookingAttachments(id),
    getBookingCandidates: async (params) =>
      datasource.getBookingCandidates(params),
    getBudgetMovePreview: async (params) =>
      datasource.getBudgetMovePreview(params),
    getBudgetSuggestions: async (id) => datasource.getBudgetSuggestions(id),
    getCompareCandidates: async (params) =>
      datasource.getCompareCandidates(params),
    getFxRate: async (params) => datasource.getFxRate(params),
    getGuestSuggestions: async (params) =>
      datasource.getGuestSuggestions(params),
    getHomeTrips: async (params) => datasource.getHomeTrips(params),
    getItinerary: async (params) => datasource.getItinerary(params),
    getItinerarySummary: async (params) =>
      datasource.getItinerarySummary(params),
    getPlaceCategories: async (params) => datasource.getPlaceCategories(params),
    getTravelMode: async () => datasource.getTravelMode(),
    getTrip: async (params) => datasource.getTrip(params),
    getTripBooking: async (id) => datasource.getTripBooking(id),
    getTripBookings: async (params) => datasource.getTripBookings(params),
    getTripBudget: async (params) => datasource.getTripBudget(params),
    getTripCalendarFeed: async (tripId) =>
      datasource.getTripCalendarFeed(tripId),
    getTripCompare: async (params) => datasource.getTripCompare(params),
    getTripDay: async (params) => datasource.getTripDay(params),
    getTripExpenses: async (params) => datasource.getTripExpenses(params),
    getTripLinkCandidates: async (params) =>
      datasource.getTripLinkCandidates(params),
    getTripPlaces: async (params) => datasource.getTripPlaces(params),
    getTripReport: async (params) => datasource.getTripReport(params),
    getTrips: async (params) => datasource.getTrips(params),
    getVisitedPlaces: async (params) => datasource.getVisitedPlaces(params),
    linkBookingAttachment: async (params) =>
      datasource.linkBookingAttachment(params),
    linkBookingRows: async (params) => datasource.linkBookingRows(params),
    linkTripRows: async (params) => datasource.linkTripRows(params),
    renameBookingAttachment: async (params) =>
      datasource.renameBookingAttachment(params),
    reorderBookingAttachments: async (params) =>
      datasource.reorderBookingAttachments(params),
    reorderItineraryDay: async (params) =>
      datasource.reorderItineraryDay(params),
    rotateTripCalendarFeed: async (tripId) =>
      datasource.rotateTripCalendarFeed(tripId),
    saveTripBudget: async (params) => datasource.saveTripBudget(params),
    setItineraryDay: async (params) => datasource.setItineraryDay(params),
    setPlaceVisit: async (params) => datasource.setPlaceVisit(params),
    setTravelMode: async (params) => datasource.setTravelMode(params),
    unlinkBookingRow: async (params) => datasource.unlinkBookingRow(params),
    unlinkTripRow: async (params) => datasource.unlinkTripRow(params),
    updateItineraryItem: async (params) =>
      datasource.updateItineraryItem(params),
    updatePlaceCategory: async (params) =>
      datasource.updatePlaceCategory(params),
    updateTrip: async (params) => datasource.updateTrip(params),
    updateTripBooking: async (params) => datasource.updateTripBooking(params),
    updateTripCalendarFeed: async (params) =>
      datasource.updateTripCalendarFeed(params),
    updateTripPlace: async (params) => datasource.updateTripPlace(params),
    uploadBookingAttachment: async (params) =>
      datasource.uploadBookingAttachment(params),
  };
}

export default travelRepositoryImpl;
