import { Datasources } from "@data/datasource";

import travelRepositoryImpl from "./travelRepositoryImpl";

const methods = [
  "applyPackingTemplates",
  "clearPackingItemPacked",
  "createPackingItems",
  "createPackingTemplate",
  "deletePackingItem",
  "deletePackingTemplate",
  "getPackingTemplate",
  "getPackingTemplates",
  "getTripPacking",
  "renamePackingCategory",
  "saveTripPackingAsTemplate",
  "setPackingItemPacked",
  "unpackTripItems",
  "updatePackingItem",
  "updatePackingTemplate",
  "applyChecklistTemplates",
  "clearChecklistItemDone",
  "createChecklistItems",
  "createChecklistTemplate",
  "deleteChecklistItem",
  "deleteChecklistTemplate",
  "getChecklistTemplate",
  "getChecklistTemplates",
  "getTripChecklist",
  "saveTripChecklistAsTemplate",
  "setChecklistItemDone",
  "updateChecklistItem",
  "updateChecklistTemplate",
  "createTripBooking",
  "deleteTripBooking",
  "createTripCalendarFeed",
  "deleteTripCalendarFeed",
  "downloadBookingCalendar",
  "downloadTripCalendar",
  "getTripCalendarFeed",
  "getTripNotices",
  "setTripNoticesMuted",
  "rotateTripCalendarFeed",
  "updateTripCalendarFeed",
  "deleteBookingAttachment",
  "getBookingAttachments",
  "linkBookingAttachment",
  "renameBookingAttachment",
  "reorderBookingAttachments",
  "uploadBookingAttachment",
  "getBookingCandidates",
  "getTripBooking",
  "getTripBookings",
  "linkBookingRows",
  "unlinkBookingRow",
  "updateTripBooking",
  "confirmTransactionAmount",
  "createItineraryItem",
  "deleteItineraryItem",
  "getItinerary",
  "getItinerarySummary",
  "reorderItineraryDay",
  "setItineraryDay",
  "updateItineraryItem",
  "createTrip",
  "deleteTrip",
  "deleteTripBudget",
  "clearSavingsTransfer",
  "countCash",
  "createWallet",
  "deleteCurrencyPlan",
  "exchangeBack",
  "getCurrency",
  "getWalletCandidates",
  "markWallet",
  "registerPurchase",
  "saveCurrencyPlan",
  "unmarkWallet",
  "deleteSavingsGoal",
  "getSavingsCandidates",
  "getSavingsGoal",
  "saveSavingsGoal",
  "setSavingsTransfer",
  "getBudgetMovePreview",
  "getBudgetSuggestions",
  "getFxRate",
  "getGuestSuggestions",
  "getTrip",
  "getTripBudget",
  "getTripExpenses",
  "getTripLinkCandidates",
  "getTrips",
  "linkTripRows",
  "saveTripBudget",
  "setTravelMode",
  "dismissTripFromHome",
  "getHomeTrips",
  "unlinkTripRow",
  "updateTrip",
] as const;
const travelDatasource = Object.fromEntries(
  methods.map((method) => [method, jest.fn().mockResolvedValue(method)]),
) as Record<(typeof methods)[number], jest.Mock>;
const repository = travelRepositoryImpl({
  travelDatasource,
} as unknown as Datasources);

beforeEach(() => jest.clearAllMocks());

it.each(methods)("SHOULD forward %s to the datasource", async (method) => {
  const params = { id: "x" } as never;

  expect(await repository[method](params)).toBe(method);
  expect(travelDatasource[method]).toHaveBeenCalledWith(params);
});

it("SHOULD forward getTravelMode, which takes no params", async () => {
  const getTravelMode = jest.fn().mockResolvedValue("mode");
  const repo = travelRepositoryImpl({
    travelDatasource: { ...travelDatasource, getTravelMode },
  } as unknown as Datasources);

  expect(await repo.getTravelMode()).toBe("mode");
  expect(getTravelMode).toHaveBeenCalledWith();
});
