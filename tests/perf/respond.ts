import {
  accountRow,
  apiTokens,
  inboxList,
  inboxUpcoming,
  largeAccountRows,
  overview,
} from "./fixtures/finance";
import { financingDetail, financingList } from "./fixtures/financing";
import { goalDetail, goalList, goalPreview } from "./fixtures/goal";
import {
  assetAnalysis,
  assetAnalysisForm,
  assetAnalysisHistory,
  investmentAllocation,
  investmentAsset,
  investmentAssetReviews,
  investmentContribution,
  investmentDetail,
  investmentReviewContext,
  investmentReviews,
  investmentReviewsSummary,
  investmentsDashboard,
  investmentsSummary,
  marketIndexes,
  marketIndexHistory,
  matrixGroups,
  matrixTemplate,
  reinvestmentSettings,
} from "./fixtures/investment";
import {
  routineComments,
  routineDay,
  routineDetail,
  routineExpenseCandidates,
  routineGoalDay,
  routineHome,
  routinesPage,
  routineWeek,
} from "./fixtures/routine";
import { purchaseView, stockDetail } from "./fixtures/stock";
import {
  bookingAttachments,
  bookingCandidates,
  bookingDetail,
  bookingsPage,
  bookingsSummary,
  checklistPage,
  checklistTemplate,
  checklistTemplates,
  cityCandidates,
  ideasPage,
  ideaTripItem,
  itineraryPage,
  itinerarySummary,
  packingPage,
  packingTemplate,
  packingTemplates,
  placeCategories,
  placesPage,
  splitItems,
  splitPage,
  tripItem,
  tripsPage,
  visitedPage,
  weatherPage,
} from "./fixtures/travel";
import { me } from "./fixtures/user";
import type { Method } from "./networkHarness";

const history = largeAccountRows();
// Spec 079: transaction responses are lean; the entities they reference come once in `lookups`.
const lookups = { categories: {}, tags: {} };

// Answers the HTTP calls of every module with fake data; unknown GETs answer an empty list.
function respond(method: Method, path: string): unknown {
  if (method !== "GET") {
    if (method === "POST" && path.startsWith("/v1/finance/transactions")) {
      return { item: { ...accountRow, id: "created-id" }, lookups };
    }

    return method === "POST" ? { ...accountRow, id: "created-id" } : {};
  }
  if (path === "/v1/user/me") {
    return me;
  }
  // Spec 167: the financings list, one financing with its schedule and the history pages.
  if (/^\/v1\/finance\/financings\/[^/?]+\/history/.test(path)) {
    return financingDetail.history;
  }
  if (/^\/v1\/finance\/financings\/[^/?]+(\?|$)/.test(path)) {
    return financingDetail;
  }
  if (path.startsWith("/v1/finance/financings")) {
    return financingList;
  }
  // Spec 168: the goals list, one goal with its months and plan, and the plan preview.
  if (path.startsWith("/v1/finance/goals/preview")) {
    return goalPreview;
  }
  if (/^\/v1\/finance\/goals\/[^/?]+(\?|$)/.test(path)) {
    return goalDetail;
  }
  if (path.startsWith("/v1/finance/goals")) {
    return goalList;
  }
  // Spec 165: the caller's API tokens (Integrations list and the Config count chip).
  if (path.startsWith("/v1/api-tokens")) {
    return apiTokens;
  }
  // Spec 113: the stored indexes and the history of one.
  if (/^\/v1\/investments\/market-indexes\/[A-Z]+\/history/.test(path)) {
    return marketIndexHistory;
  }
  if (path.startsWith("/v1/investments/market-indexes")) {
    return marketIndexes;
  }
  // Spec 165: the monthly reinvestment settings of one owner.
  if (path.startsWith("/v1/investments/reinvestment-settings")) {
    return reinvestmentSettings;
  }
  // Spec 142: the Fundamental matrix groups, the template and the analysis of one asset.
  if (path.startsWith("/v1/investments/analysis-groups/template")) {
    return matrixTemplate;
  }
  if (path.startsWith("/v1/investments/analysis-groups")) {
    return matrixGroups;
  }
  if (/^\/v1\/investments\/assets\/[^/]+\/analysis\/form/.test(path)) {
    return assetAnalysisForm;
  }
  if (/^\/v1\/investments\/assets\/[^/]+\/analysis\/history/.test(path)) {
    return assetAnalysisHistory;
  }
  if (/^\/v1\/investments\/assets\/[^/]+\/analysis/.test(path)) {
    return assetAnalysis;
  }
  // Spec 170: the "data to answer" panel of the review.
  if (/^\/v1\/investments\/assets\/[^/]+\/review-context/.test(path)) {
    return investmentReviewContext;
  }
  // Spec 141: the reviews of one owner, their summary and the history of one asset.
  if (path.startsWith("/v1/investments/reviews/summary")) {
    return investmentReviewsSummary;
  }
  if (path.startsWith("/v1/investments/reviews")) {
    return investmentReviews;
  }
  if (/^\/v1\/investments\/assets\/[^/]+\/reviews/.test(path)) {
    return investmentAssetReviews;
  }
  // Spec 139: the allocation of one owner and the simulation.
  if (path.startsWith("/v1/investments/allocation/simulate")) {
    return investmentContribution;
  }
  if (path.startsWith("/v1/investments/allocation")) {
    return investmentAllocation;
  }
  // Spec 110: the investments overview.
  if (path.startsWith("/v1/investments/dashboard")) {
    return investmentsDashboard;
  }
  // Spec 190: the conversation of an occurrence (before the routine detail, whose pattern stops at a `/`).
  if (
    /^\/v1\/routines\/tasks\/[^/?]+\/occurrences\/[^/?]+\/comments/.test(path)
  ) {
    return routineComments;
  }
  // Spec 191: the entries of one goal day (before the routine detail, whose pattern stops at a `/`).
  if (/^\/v1\/routines\/tasks\/[^/?]+\/goal-days\/[^/?]+/.test(path)) {
    return routineGoalDay;
  }
  // Spec 174: one day of occurrences (before the routine detail, whose pattern would read `day` as an id).
  if (path.startsWith("/v1/routines/day")) {
    return routineDay;
  }
  // Spec 181: the Home card read (before the routine detail, whose pattern would read `home` as an id).
  if (path.startsWith("/v1/routines/home")) {
    return routineHome;
  }
  // Spec 178: the week read (before the routine detail, whose pattern would read `week` as an id).
  if (path.startsWith("/v1/routines/week")) {
    return routineWeek;
  }
  // Spec 187: the candidates of the link modal (before the routine detail, whose pattern stops at a `/`).
  if (/^\/v1\/routines\/[^/?]+\/expense-candidates/.test(path)) {
    return routineExpenseCandidates;
  }
  // Spec 173: the routines list and one routine with its tasks.
  if (/^\/v1\/routines\/[^/?]+(\?|$)/.test(path)) {
    return routineDetail;
  }
  if (path.startsWith("/v1/routines")) {
    return routinesPage;
  }
  // Spec 154: no trip qualifies for the Home card.
  if (path.startsWith("/v1/travel/home")) {
    return { cards: [], moreCount: 0, placement: null };
  }
  // Spec 109: the home section.
  if (path.startsWith("/v1/investments/summary")) {
    return investmentsSummary;
  }
  // Investments (spec 102): the detail of one asset, else the list.
  if (/^\/v1\/investments\/assets\/[^/?]+(\?|$)/.test(path)) {
    return { item: investmentDetail };
  }
  if (path.startsWith("/v1/investments/assets")) {
    return { items: [investmentAsset] };
  }
  // Spec 143: the trips of the list, one trip and the guest suggestions.
  if (path.startsWith("/v1/travel/guest-suggestions")) {
    return { items: [] };
  }
  // Spec 151: the bookings of a trip, one booking and the candidates of "Link existing".
  if (/^\/v1\/travel\/trips\/[^/?]+\/bookings/.test(path)) {
    return path.includes("summary=true") ? bookingsSummary : bookingsPage;
  }
  // Spec 152: the attachments of a booking and a signed link.
  if (/^\/v1\/travel\/bookings\/[^/?]+\/attachments/.test(path)) {
    return bookingAttachments;
  }
  if (/^\/v1\/travel\/attachments\/[^/?]+\/link/.test(path)) {
    return {
      expiresAt: "2027-01-10T14:07:11Z",
      url: "/api/v1/travel/attachments/att-1/file?sig=x",
    };
  }
  if (/^\/v1\/travel\/bookings\/[^/?]+\/link-candidates/.test(path)) {
    return bookingCandidates;
  }
  if (/^\/v1\/travel\/bookings\/[^/?]+/.test(path)) {
    return bookingDetail;
  }
  // Spec 150: the itinerary of a trip (full and summary).
  if (/^\/v1\/travel\/trips\/[^/?]+\/itinerary/.test(path)) {
    return path.includes("summary=true") ? itinerarySummary : itineraryPage;
  }
  // Spec 155: the checklist of a trip and the checklist templates.
  if (/^\/v1\/travel\/trips\/[^/?]+\/checklist/.test(path)) {
    return checklistPage;
  }
  if (/^\/v1\/travel\/checklist-templates\/[^/?]+/.test(path)) {
    return checklistTemplate;
  }
  if (path.startsWith("/v1/travel/checklist-templates")) {
    return checklistTemplates;
  }
  // Spec 156: the packing list of a trip and the packing templates.
  if (/^\/v1\/travel\/trips\/[^/?]+\/packing/.test(path)) {
    return packingPage;
  }
  if (/^\/v1\/travel\/packing-templates\/[^/?]+/.test(path)) {
    return packingTemplate;
  }
  if (path.startsWith("/v1/travel/packing-templates")) {
    return packingTemplates;
  }
  // Spec 159: the split of a trip and its items.
  if (/^\/v1\/travel\/trips\/[^/?]+\/split\/items/.test(path)) {
    return splitItems;
  }
  if (/^\/v1\/travel\/trips\/[^/?]+\/split/.test(path)) {
    return splitPage;
  }
  // Spec 158: the weather of a trip and the candidate cities of a destination.
  if (/^\/v1\/travel\/trips\/[^/?]+\/weather/.test(path)) {
    return weatherPage;
  }
  if (
    /^\/v1\/travel\/trips\/[^/?]+\/destinations\/[^/?]+\/city-candidates/.test(
      path,
    )
  ) {
    return cityCandidates;
  }
  // Spec 149: the places of a trip, the places visited and the place categories.
  if (/^\/v1\/travel\/trips\/[^/?]+\/places/.test(path)) {
    return placesPage;
  }
  if (path.startsWith("/v1/travel/visited-places")) {
    return visitedPage;
  }
  if (path.startsWith("/v1/travel/place-categories")) {
    return placeCategories;
  }
  // Spec 164: one idea for the plan modal and the IDEAS page of the list.
  if (/^\/v1\/travel\/trips\/idea-1(\?|$)/.test(path)) {
    return { item: ideaTripItem };
  }
  if (/^\/v1\/travel\/trips\/[^/?]+/.test(path)) {
    return { item: tripItem };
  }
  if (path.startsWith("/v1/travel/trips")) {
    return path.includes("group=IDEAS") ? ideasPage : tripsPage;
  }
  // Spec 124: the bell, the center, the preferences and the devices.
  if (path.startsWith("/v1/notifications/unread-count")) {
    return { count: 3 };
  }
  if (path.startsWith("/v1/notifications/summary-preview")) {
    return { count: 0, hasItems: false };
  }
  if (path.startsWith("/v1/notifications/preferences")) {
    return {
      billLeadDays: 3,
      families: [],
      invoiceLeadDays: 3,
      locale: "pt-BR",
      quietEnd: "07:00",
      quietStart: "22:00",
      summaryTime: "08:00",
      tickMinutes: 15,
      timeZone: "America/Sao_Paulo",
      types: {
        FINANCE_BILL_DUE: true,
        FINANCE_INVOICE_DUE: true,
        STOCK_EXPIRING: true,
        STOCK_OPENED_EXPIRING: true,
      },
    };
  }
  if (path.startsWith("/v1/notifications/devices")) {
    return { items: [] };
  }
  if (path.startsWith("/v1/notifications")) {
    return { items: [], nextCursor: null };
  }
  // Spec 120: markets, the pending purchases, one purchase and the closing preview.
  if (path.startsWith("/v1/stock/markets")) {
    return { items: [] };
  }
  if (path.startsWith("/v1/stock/purchases/pending")) {
    return { items: [] };
  }
  if (/^\/v1\/stock\/purchases\/[^/?]+\/close-preview/.test(path)) {
    return {
      expirations: [],
      financeParts: null,
      missingPrices: [],
      needsDefaultFinanceCategory: false,
      newItems: [],
      unknownWeight: [],
    };
  }
  if (/^\/v1\/stock\/purchases\/[^/?]+(\?|$)/.test(path)) {
    return purchaseView;
  }
  // Spec 118: the restock summary, the lists, one list and the rows.
  if (path.startsWith("/v1/stock/shopping-lists/restock-summary")) {
    return { count: 0, groups: [], totals: [] };
  }
  if (/^\/v1\/stock\/shopping-lists\/[^/?]+(\?|$)/.test(path)) {
    return {
      groups: [],
      list: {
        currency: "BRL",
        id: "list-1",
        isDefault: true,
        name: "Mercado",
        owner: "USER",
        ownerId: "user-1",
        status: "ACTIVE",
      },
      totals: {
        autoCount: 0,
        estimatedTotalCents: 0,
        pricedCount: 0,
        rowCount: 0,
      },
    };
  }
  if (path.startsWith("/v1/stock/shopping-lists")) {
    return { items: [] };
  }
  // Spec 117: one location (the QR route header).
  if (/^\/v1\/stock\/locations\/[^/?]+$/.test(path)) {
    return {
      id: "location-1",
      itemCount: 3,
      name: "Pantry",
      owner: "USER",
      ownerId: "user-1",
      status: "ACTIVE",
    };
  }
  // Stock (spec 116): categories, locations, suggestions, the history and the detail of one item.
  if (
    path.startsWith("/v1/stock/categories") ||
    path.startsWith("/v1/stock/locations") ||
    path.startsWith("/v1/stock/items/frequent") ||
    path.startsWith("/v1/stock/items/suggestions")
  ) {
    return { items: [] };
  }
  // Spec 133: the group assistant and the prices per brand.
  if (path.startsWith("/v1/stock/items/group-suggestions")) {
    return { groups: [] };
  }
  if (/^\/v1\/stock\/items\/[^/?]+\/brand-prices/.test(path)) {
    return { brands: [] };
  }
  if (/^\/v1\/stock\/items\/[^/?]+\/movements/.test(path)) {
    return { items: [], nextCursor: null };
  }
  if (/^\/v1\/stock\/items\/[^/?]+(\?|$)/.test(path)) {
    return stockDetail;
  }
  // Spec 165: the "To record" inbox list and the menu badge count.
  if (path.startsWith("/v1/finance/inbox/count")) {
    return { count: 0 };
  }
  if (path.startsWith("/v1/finance/inbox/upcoming")) {
    return inboxUpcoming;
  }
  if (path.startsWith("/v1/finance/inbox")) {
    return inboxList;
  }
  // One transaction by id (spec 077).
  if (/^\/v1\/finance\/transactions\/[^/?]+(\?|$)/.test(path)) {
    return { item: accountRow, lookups };
  }
  // The month of the transactions screen in one answer (spec 080).
  if (path.startsWith("/v1/finance/month")) {
    return {
      dailyBalances: { accounts: [], days: [], month: "2026-11" },
      invoices: [],
      lookups,
      month: "2026-11",
      projections: [],
      rows: { items: [accountRow], nextCursor: null },
      summary: {
        currency: "BRL",
        expense: 0,
        income: 0,
        projectedExpense: 0,
        projectedIncome: 0,
        toPay: 0,
        toReceive: 0,
      },
    };
  }
  if (path.startsWith("/v1/finance/transactions")) {
    // The API answers in keyset pages (spec 078).
    if (path.includes("source=CARD")) {
      return { items: [], lookups, nextCursor: null };
    }

    return {
      items: path.includes("from=") ? [accountRow] : history,
      lookups,
      nextCursor: null,
    };
  }
  if (path.startsWith("/v1/finance/accounts/daily-balances")) {
    return {};
  }
  if (path.startsWith("/v1/finance/credit-cards/overview")) {
    return overview;
  }

  return [];
}

export default respond;
