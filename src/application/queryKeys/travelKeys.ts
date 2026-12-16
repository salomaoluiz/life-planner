// Spec 143: every travel query key lives here, under one root, so a trip write invalidates exactly the screens it moves.
type Key = string[];

const ROOT = "travel";

export const travelKeys = {
  all: (): Key => [ROOT],
  // Spec 151: every booking read (a finance write moves Paid / Left to pay), the list of a trip and one booking.
  allBookings: (): Key => [ROOT, "bookings"],
  // Every budget: a finance write moves the spent amounts.
  allBudgets: (): Key => [ROOT, "budget"],
  // Spec 155: every checklist read (a checklist write moves the section, the screen and the Home card).
  allChecklists: (): Key => [ROOT, "checklist"],
  // Spec 162: every exchange and wallets read (a finance write moves the balances and the averages).
  allCurrency: (): Key => [ROOT, "currency"],
  // Spec 147: the day panel of a trip (full or summary) and every one of them, moved by any finance write.
  allDays: (): Key => [ROOT, "day"],
  // Every expenses list: a finance write can move the rows linked to a trip.
  allExpenses: (): Key => [ROOT, "expenses"],
  // Spec 154: the trip cards of the Home, moved by any finance, itinerary or booking write.
  allHome: (): Key => [ROOT, "home"],
  // Spec 149: every place read (a place write moves the list, the detail preview and the visited list).
  // Spec 156: every packing read (a packing write moves the section, the screen and the templates).
  allPackings: (): Key => [ROOT, "packing"],
  allPlaces: (): Key => [ROOT, "places"],
  // Spec 148: every report and comparison, moved by any finance write.
  allReports: (): Key => [ROOT, "report"],
  // Spec 161: every savings goal read (a finance or investment write moves the saved amount).
  allSavings: (): Key => [ROOT, "savings"],
  // Spec 159: the split of a trip (balances) and its items by state; every split write moves both.
  allSplit: (): Key => [ROOT, "split"],
  // Spec 158: the weather of a trip (and of one destination), shared by the section, the day panel, the itinerary and the
  // packing hint; the city candidates of a destination.
  allWeather: (): Key => [ROOT, "weather"],
  // Spec 152: the files of one booking.
  attachments: (bookingId: string): Key => [
    ROOT,
    "bookings",
    "attachments",
    bookingId,
  ],
  booking: (id: string): Key => [ROOT, "bookings", "one", id],
  bookingCandidates: (id: string, q: string, source: string): Key => [
    ROOT,
    "bookings",
    "candidates",
    id,
    q,
    source,
  ],
  bookings: (id: string, kind = "", status = "", summary = false): Key => [
    ROOT,
    "bookings",
    "list",
    id,
    kind,
    status,
    summary ? "summary" : "full",
  ],
  // Spec 146: the budget of a trip, its suggestions and the move preview.
  budget: (id: string): Key => [ROOT, "budget", id],
  // Spec 146: the expense categories of the trip owner (the picker of the budget).
  budgetCategories: (ownerId: string): Key => [
    ROOT,
    "budgetCategories",
    ownerId,
  ],
  budgetSuggestions: (id: string): Key => [ROOT, "budgetSuggestions", id],
  // Spec 153: the private calendar link of a trip (the caller's own).
  calendar: (tripId: string): Key => [ROOT, "calendar", tripId],
  // Spec 144: the expenses of a trip and the candidates of "Bring existing".
  candidates: (
    id: string,
    q: string,
    from: string,
    to: string,
    source: string,
  ): Key => [ROOT, "candidates", id, q, from, to, source],
  checklist: (id: string, summary = false): Key => [
    ROOT,
    "checklist",
    "trip",
    id,
    summary ? "summary" : "full",
  ],
  checklistTemplate: (id: string): Key => [ROOT, "checklist", "template", id],
  checklistTemplates: (locale = ""): Key => [
    ROOT,
    "checklist",
    "templates",
    locale,
  ],
  cityCandidates: (tripId: string, destinationId: string, q: string): Key => [
    ROOT,
    "weather",
    "cities",
    tripId,
    destinationId,
    q,
  ],
  // Spec 162: the wallets view of a trip (with the client's day) and the accounts that can become a wallet.
  // Spec 163: the closing view of a trip and the rows of one invoice group.
  closing: (id: string): Key => [ROOT, "closing", id],
  closingGroup: (id: string, key: string): Key => [ROOT, "closing", id, key],
  // Spec 148: the comparison of 2 to 4 trips, its candidates and the report of one trip (computed on read, so every
  // finance write moves them).
  compare: (ids: string[]): Key => [ROOT, "report", "compare", ...ids],
  compareCandidates: (): Key => [ROOT, "compareCandidates"],
  currency: (id: string, today = ""): Key => [ROOT, "currency", id, today],
  currencyCandidates: (id: string): Key => [ROOT, "currency", "candidates", id],
  day: (id: string, summary = false): Key =>
    summary ? [ROOT, "day", id, "summary"] : [ROOT, "day", id],
  // Spec 145: the trips whose travel mode is on, the rate of a day and the estimated rows of a trip.
  estimated: (id: string): Key => [ROOT, "expenses", id, "estimated"],
  expenses: (id: string, budgetLineId = "", date = "", phase = ""): Key => [
    ROOT,
    "expenses",
    id,
    ...(budgetLineId ? ["line", budgetLineId] : []),
    ...(date ? ["date", date] : []),
    ...(phase ? ["phase", phase] : []),
  ],
  // Spec 144: the trips the finance filter offers (current first, past, cancelled last).
  filterTrips: (): Key => [ROOT, "filterTrips"],
  fxRate: (currency: string, date: string): Key => [
    ROOT,
    "fxRate",
    currency,
    date,
  ],
  guests: (ownerId: string, q: string): Key => [ROOT, "guests", ownerId, q],
  // Spec 154: the trip cards of the Home (under the root, so every trip, finance, itinerary or booking write moves it).
  home: (ownersKey: string): Key => [ROOT, "home", ownersKey],
  // Spec 150: the itinerary of a trip (full or the summary of the detail and the day panel).
  itinerary: (id: string, summary = false): Key =>
    summary ? [ROOT, "itinerary", id, "summary"] : [ROOT, "itinerary", id],
  movePreview: (id: string, familyId: string): Key => [
    ROOT,
    "movePreview",
    id,
    familyId,
  ],
  // Spec 157: the requester's notices of a trip (mute and next reminders).
  notices: (tripId: string): Key => [ROOT, "notices", tripId],
  // Spec 155: the checklist of a trip (full or summary), the templates and one template.
  // Spec 156: the packing list of a trip (full or summary), the templates and one template.
  packing: (id: string, summary = false): Key => [
    ROOT,
    "packing",
    "trip",
    id,
    summary ? "summary" : "full",
  ],
  packingTemplate: (id: string): Key => [ROOT, "packing", "template", id],
  packingTemplates: (locale = ""): Key => [
    ROOT,
    "packing",
    "templates",
    locale,
  ],
  // Spec 149: the places of a trip (full or the detail preview), the visited places and the place categories.
  placeCategories: (ownerType: string, ownerId: string): Key => [
    ROOT,
    "placeCategories",
    ownerType,
    ownerId,
  ],
  places: (id: string, summary = false): Key =>
    summary ? [ROOT, "places", id, "summary"] : [ROOT, "places", id],
  report: (id: string): Key => [ROOT, "report", id],
  // Spec 161: the savings goal of a trip (with the client's day) and the sources it can use.
  savingsCandidates: (id: string): Key => [ROOT, "savings", "candidates", id],
  savingsGoal: (id: string, today = ""): Key => [
    ROOT,
    "savings",
    "goal",
    id,
    today,
  ],
  settlementCandidates: (
    tripId: string,
    direction: string,
    currency: string,
    date: string,
  ): Key => [
    ROOT,
    "settlements",
    "candidates",
    tripId,
    direction,
    currency,
    date,
  ],
  settlements: (tripId: string): Key => [ROOT, "settlements", tripId],
  split: (tripId: string): Key => [ROOT, "split", "trip", tripId],
  splitItems: (tripId: string, state: string): Key => [
    ROOT,
    "split",
    "items",
    tripId,
    state,
  ],
  travelMode: (): Key => [ROOT, "travelMode"],
  trip: (id: string): Key => [ROOT, "trip", id],
  trips: (group: string, ownerId: string, cancelled: boolean): Key => [
    ROOT,
    "trips",
    group,
    ownerId,
    String(cancelled),
  ],
  visitedPlaces: (
    categoryKey: string,
    minRating: number,
    recommended: boolean,
    q: string,
  ): Key => [
    ROOT,
    "places",
    "visited",
    categoryKey,
    String(minRating),
    String(recommended),
    q,
  ],
  weather: (tripId: string, destinationId?: string): Key => [
    ROOT,
    "weather",
    "trip",
    tripId,
    destinationId ?? "",
  ],
};
