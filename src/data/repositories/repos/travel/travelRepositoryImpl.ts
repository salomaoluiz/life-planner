import { Datasources } from "@data/datasource";
import { TravelRepository } from "@domain/repositories/travel";

// Reads go straight to the API (React Query caches them); there is no repository cache for trips.
function travelRepositoryImpl(datasources: Datasources): TravelRepository {
  const datasource = datasources.travelDatasource;

  return {
    applyChecklistTemplates: async (params) =>
      datasource.applyChecklistTemplates(params),
    applyPackingTemplates: async (params) =>
      datasource.applyPackingTemplates(params),
    bulkTripShares: async (params) => datasource.bulkTripShares(params),
    clearChecklistItemDone: async (id) => datasource.clearChecklistItemDone(id),
    clearPackingItemPacked: async (id) => datasource.clearPackingItemPacked(id),
    clearPlaceVisit: async (id) => datasource.clearPlaceVisit(id),
    clearSavingsTransfer: async (id) => datasource.clearSavingsTransfer(id),
    confirmEstimatedAmounts: async (params) =>
      datasource.confirmEstimatedAmounts(params),
    confirmTransactionAmount: async (params) =>
      datasource.confirmTransactionAmount(params),
    countCash: async (params) => datasource.countCash(params),
    createChecklistItems: async (params) =>
      datasource.createChecklistItems(params),
    createChecklistTemplate: async (params) =>
      datasource.createChecklistTemplate(params),
    createGuestExpense: async (params) => datasource.createGuestExpense(params),
    createItineraryItem: async (params) =>
      datasource.createItineraryItem(params),
    createPackingItems: async (params) => datasource.createPackingItems(params),
    createPackingTemplate: async (params) =>
      datasource.createPackingTemplate(params),
    createPlaceCategory: async (params) =>
      datasource.createPlaceCategory(params),
    createTrip: async (params) => datasource.createTrip(params),
    createTripBooking: async (params) => datasource.createTripBooking(params),
    createTripCalendarFeed: async (params) =>
      datasource.createTripCalendarFeed(params),
    createTripPlace: async (params) => datasource.createTripPlace(params),
    createTripSettlement: async (params) =>
      datasource.createTripSettlement(params),
    createWallet: async (params) => datasource.createWallet(params),
    deleteBookingAttachment: async (id) =>
      datasource.deleteBookingAttachment(id),
    deleteChecklistItem: async (id) => datasource.deleteChecklistItem(id),
    deleteChecklistTemplate: async (id) =>
      datasource.deleteChecklistTemplate(id),
    deleteCurrencyPlan: async (id) => datasource.deleteCurrencyPlan(id),
    deleteGuestExpense: async (id) => datasource.deleteGuestExpense(id),
    deleteItineraryItem: async (params) =>
      datasource.deleteItineraryItem(params),
    deletePackingItem: async (id) => datasource.deletePackingItem(id),
    deletePackingTemplate: async (id) => datasource.deletePackingTemplate(id),
    deletePlaceCategory: async (id) => datasource.deletePlaceCategory(id),
    deleteSavingsGoal: async (id) => datasource.deleteSavingsGoal(id),
    deleteTrip: async (id) => datasource.deleteTrip(id),
    deleteTripBooking: async (id) => datasource.deleteTripBooking(id),
    deleteTripBudget: async (id) => datasource.deleteTripBudget(id),
    deleteTripCalendarFeed: async (tripId) =>
      datasource.deleteTripCalendarFeed(tripId),
    deleteTripPlace: async (id) => datasource.deleteTripPlace(id),
    deleteTripSettlement: async (id) => datasource.deleteTripSettlement(id),
    deleteTripShare: async (params) => datasource.deleteTripShare(params),
    dismissTripFromHome: async (params) =>
      datasource.dismissTripFromHome(params),
    downloadBookingCalendar: async (params) =>
      datasource.downloadBookingCalendar(params),
    downloadTripCalendar: async (params) =>
      datasource.downloadTripCalendar(params),
    exchangeBack: async (params) => datasource.exchangeBack(params),
    getBookingAttachments: async (id) => datasource.getBookingAttachments(id),
    getBookingCandidates: async (params) =>
      datasource.getBookingCandidates(params),
    getBudgetMovePreview: async (params) =>
      datasource.getBudgetMovePreview(params),
    getBudgetSuggestions: async (id) => datasource.getBudgetSuggestions(id),
    getChecklistTemplate: async (id) => datasource.getChecklistTemplate(id),
    getChecklistTemplates: async (locale) =>
      datasource.getChecklistTemplates(locale),
    getCityCandidates: async (params) => datasource.getCityCandidates(params),
    getClosing: async (params) => datasource.getClosing(params),
    getClosingGroup: async (params) => datasource.getClosingGroup(params),
    getCompareCandidates: async (params) =>
      datasource.getCompareCandidates(params),
    getCurrency: async (params) => datasource.getCurrency(params),
    getFxRate: async (params) => datasource.getFxRate(params),
    getGuestSuggestions: async (params) =>
      datasource.getGuestSuggestions(params),
    getHomeTrips: async (params) => datasource.getHomeTrips(params),
    getItinerary: async (params) => datasource.getItinerary(params),
    getItinerarySummary: async (params) =>
      datasource.getItinerarySummary(params),
    getPackingTemplate: async (id) => datasource.getPackingTemplate(id),
    getPackingTemplates: async (locale) =>
      datasource.getPackingTemplates(locale),
    getPlaceCategories: async (params) => datasource.getPlaceCategories(params),
    getSavingsCandidates: async (params) =>
      datasource.getSavingsCandidates(params),
    getSavingsGoal: async (params) => datasource.getSavingsGoal(params),
    getSettlementCandidates: async (params) =>
      datasource.getSettlementCandidates(params),
    getSplitItems: async (params) => datasource.getSplitItems(params),
    getTravelMode: async () => datasource.getTravelMode(),
    getTrip: async (params) => datasource.getTrip(params),
    getTripBooking: async (id) => datasource.getTripBooking(id),
    getTripBookings: async (params) => datasource.getTripBookings(params),
    getTripBudget: async (params) => datasource.getTripBudget(params),
    getTripCalendarFeed: async (tripId) =>
      datasource.getTripCalendarFeed(tripId),
    getTripChecklist: async (params) => datasource.getTripChecklist(params),
    getTripCompare: async (params) => datasource.getTripCompare(params),
    getTripDay: async (params) => datasource.getTripDay(params),
    getTripExpenses: async (params) => datasource.getTripExpenses(params),
    getTripLinkCandidates: async (params) =>
      datasource.getTripLinkCandidates(params),
    getTripNotices: async (tripId) => datasource.getTripNotices(tripId),
    getTripPacking: async (params) => datasource.getTripPacking(params),
    getTripPlaces: async (params) => datasource.getTripPlaces(params),
    getTripReport: async (params) => datasource.getTripReport(params),
    getTrips: async (params) => datasource.getTrips(params),
    getTripSettlements: async (params) => datasource.getTripSettlements(params),
    getTripSplit: async (params) => datasource.getTripSplit(params),
    getTripWeather: async (params) => datasource.getTripWeather(params),
    getVisitedPlaces: async (params) => datasource.getVisitedPlaces(params),
    getWalletCandidates: async (params) =>
      datasource.getWalletCandidates(params),
    linkBookingAttachment: async (params) =>
      datasource.linkBookingAttachment(params),
    linkBookingRows: async (params) => datasource.linkBookingRows(params),
    linkTripRows: async (params) => datasource.linkTripRows(params),
    markWallet: async (params) => datasource.markWallet(params),
    registerPurchase: async (params) => datasource.registerPurchase(params),
    renameBookingAttachment: async (params) =>
      datasource.renameBookingAttachment(params),
    renamePackingCategory: async (params) =>
      datasource.renamePackingCategory(params),
    reorderBookingAttachments: async (params) =>
      datasource.reorderBookingAttachments(params),
    reorderItineraryDay: async (params) =>
      datasource.reorderItineraryDay(params),
    rotateTripCalendarFeed: async (tripId) =>
      datasource.rotateTripCalendarFeed(tripId),
    saveCurrencyPlan: async (params) => datasource.saveCurrencyPlan(params),
    saveSavingsGoal: async (params) => datasource.saveSavingsGoal(params),
    saveTripBudget: async (params) => datasource.saveTripBudget(params),
    saveTripChecklistAsTemplate: async (params) =>
      datasource.saveTripChecklistAsTemplate(params),
    saveTripPackingAsTemplate: async (params) =>
      datasource.saveTripPackingAsTemplate(params),
    setChecklistItemDone: async (id) => datasource.setChecklistItemDone(id),
    setClosingPreference: async (iofBp) =>
      datasource.setClosingPreference(iofBp),
    setDestinationCity: async (params) => datasource.setDestinationCity(params),
    setItineraryDay: async (params) => datasource.setItineraryDay(params),
    setLeftoverKept: async (params) => datasource.setLeftoverKept(params),
    setPackingItemPacked: async (id) => datasource.setPackingItemPacked(id),
    setPlaceVisit: async (params) => datasource.setPlaceVisit(params),
    setSavingsTransfer: async (params) => datasource.setSavingsTransfer(params),
    setSplitGroups: async (params) => datasource.setSplitGroups(params),
    setSplitSettings: async (params) => datasource.setSplitSettings(params),
    setTravelMode: async (params) => datasource.setTravelMode(params),
    setTripNoticesMuted: async (params) =>
      datasource.setTripNoticesMuted(params),
    setTripShare: async (params) => datasource.setTripShare(params),
    unlinkBookingRow: async (params) => datasource.unlinkBookingRow(params),
    unlinkTripRow: async (params) => datasource.unlinkTripRow(params),
    unmarkWallet: async (params) => datasource.unmarkWallet(params),
    unpackTripItems: async (params) => datasource.unpackTripItems(params),
    updateChecklistItem: async (params) =>
      datasource.updateChecklistItem(params),
    updateChecklistTemplate: async (params) =>
      datasource.updateChecklistTemplate(params),
    updateGuestExpense: async (params) => datasource.updateGuestExpense(params),
    updateItineraryItem: async (params) =>
      datasource.updateItineraryItem(params),
    updatePackingItem: async (params) => datasource.updatePackingItem(params),
    updatePackingTemplate: async (params) =>
      datasource.updatePackingTemplate(params),
    updatePlaceCategory: async (params) =>
      datasource.updatePlaceCategory(params),
    updateTrip: async (params) => datasource.updateTrip(params),
    updateTripBooking: async (params) => datasource.updateTripBooking(params),
    updateTripCalendarFeed: async (params) =>
      datasource.updateTripCalendarFeed(params),
    updateTripPlace: async (params) => datasource.updateTripPlace(params),
    updateTripSettlement: async (params) =>
      datasource.updateTripSettlement(params),
    uploadBookingAttachment: async (params) =>
      datasource.uploadBookingAttachment(params),
    waiveTripDebt: async (params) => datasource.waiveTripDebt(params),
  };
}

export default travelRepositoryImpl;
