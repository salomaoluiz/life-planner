const tripItem = {
  color: "#4F5BD5",
  currency: "EUR",
  destinations: [{ countryCode: "PT", name: "Lisbon" }],
  endDate: "2027-04-26",
  icon: "airplane",
  id: "trip-1",
  name: "Portugal trip",
  owner: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a", type: "USER" },
  readOnly: false,
  startDate: "2027-04-12",
  status: "PLANNING",
  travelers: [
    {
      id: "tr-1",
      kind: "MEMBER",
      name: "Test User",
      userId: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
    },
  ],
};

const tripsPage = {
  counts: { cancelled: 0, ideas: 0, inProgress: 0, past: 0, upcoming: 1 },
  items: [tripItem],
  nextCursor: null,
};

// Spec 164: an idea (no dates, when/duration/estimate/place count) for the Ideas tab and the plan modal budgets.
const ideaTripItem = {
  color: "#4F5BD5",
  currency: "JPY",
  destinations: [
    { countryCode: "JP", id: "destination-1", name: "Tokyo" },
    { countryCode: "JP", id: "destination-2", name: "Kyoto" },
  ],
  endDate: null,
  estimate: {
    amount: 3800000,
    mode: "TOTAL",
    perDay: 253333,
    perPerson: 1900000,
    total: 3800000,
  },
  icon: "airplane",
  id: "idea-1",
  idea: {
    durationDays: 15,
    placeCount: 12,
    whenMonth: 4,
    whenYear: 2028,
  },
  name: "Japan in spring",
  notes: "See the cherry blossoms",
  owner: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a", type: "USER" },
  readOnly: false,
  startDate: null,
  status: "IDEA",
  travelers: [
    {
      id: "tr-1",
      kind: "MEMBER",
      name: "Test User",
      userId: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
    },
    { id: "tr-2", kind: "GUEST", name: "Marina" },
  ],
};

const ideasPage = {
  counts: { cancelled: 0, ideas: 1, inProgress: 0, past: 0, upcoming: 0 },
  items: [ideaTripItem],
  nextCursor: null,
};

// Spec 155: the checklist of a trip, the templates and one template.
const checklistPage = {
  canWrite: true,
  counts: { done: 1, dueSoon: 0, late: 1, noDeadline: 0, total: 2 },
  items: [
    {
      daysBefore: 90,
      dueDate: "2026-11-12",
      group: "DOCUMENTS",
      id: "ci-1",
      state: "LATE",
      title: "Passport valid for 6 months",
    },
    {
      doneAt: "2026-12-05T13:10:00.000Z",
      doneBy: "user-1",
      group: "MONEY",
      id: "ci-2",
      state: "DONE",
      title: "Tell the bank about the trip",
    },
  ],
  lookups: {
    travelers: [{ id: "tr-1", kind: "MEMBER", name: "Ana" }],
    users: [{ id: "user-1", name: "Ana" }],
  },
  nextDue: "2026-11-12",
  suggestedPreset: "INTERNATIONAL",
};
const checklistTemplates = {
  items: [
    {
      canWrite: true,
      id: "tp-1",
      itemCount: 2,
      name: "Europe with kids",
      ownerId: "user-1",
      ownerType: "USER",
    },
  ],
  presets: [
    {
      items: [
        { daysBefore: 7, group: "MONEY", perTraveler: false, title: "Bank" },
      ],
      key: "INTERNATIONAL",
      name: "International",
    },
  ],
};
const checklistTemplate = {
  canWrite: true,
  template: {
    id: "tp-1",
    items: [
      { daysBefore: 7, group: "MONEY", perTraveler: false, title: "Bank" },
    ],
    name: "Europe with kids",
    ownerId: "user-1",
    ownerType: "USER",
  },
};

// Spec 156: the packing list of a trip, the packing templates and one template.
const packingPage = {
  canWrite: true,
  categories: [
    { key: "clothes", name: "Clothes", packed: 1, preset: "CLOTHES", total: 2 },
  ],
  counts: { packed: 1, toBuy: 1, total: 2 },
  items: [
    {
      category: "Clothes",
      categoryKey: "clothes",
      effectiveQuantity: 7,
      id: "pk-1",
      name: "Socks",
      packedAt: "2026-12-05T13:10:00.000Z",
      packedBy: "user-1",
      quantity: 1,
      quantityMax: 7,
      quantityMode: "PER_DAY",
      travelerId: "tr-1",
    },
    {
      category: "Clothes",
      categoryKey: "clothes",
      id: "pk-2",
      name: "Sunscreen",
      quantityMode: "NONE",
      toBuy: true,
    },
  ],
  lookups: {
    travelers: [{ id: "tr-1", isMe: true, kind: "MEMBER", name: "Ana" }],
    users: [{ id: "user-1", name: "Ana" }],
  },
  tripDays: 15,
};
const packingTemplates = {
  items: [
    {
      canWrite: true,
      categoryCount: 1,
      id: "pt-1",
      itemCount: 2,
      name: "My bag",
      ownerId: "user-1",
      ownerType: "USER",
    },
  ],
  presets: [
    {
      items: [
        {
          category: "Clothes",
          name: "Socks",
          quantity: 4,
          quantityMode: "FIXED",
        },
      ],
      key: "BASIC",
      name: "Basic bag",
    },
  ],
};
const packingTemplate = {
  canWrite: true,
  template: {
    id: "pt-1",
    items: [
      {
        category: "Clothes",
        name: "Socks",
        perTraveler: true,
        quantityMode: "NONE",
      },
    ],
    name: "My bag",
    ownerId: "user-1",
    ownerType: "USER",
  },
};

// Spec 149: the places of a trip, the places visited and the place categories.
const placesPage = {
  canWrite: true,
  counts: { must: 1, total: 2, visited: 1 },
  items: [
    {
      categoryId: "cat-1",
      id: "place-1",
      name: "Livraria Lello",
      priority: "MUST",
    },
    {
      id: "place-2",
      name: "Torre de Belém",
      priority: "WANT",
      visit: { rating: 4, recommend: true, visitedOn: "2027-04-14" },
    },
  ],
  lookups: {
    categories: [
      {
        archived: false,
        color: "#E8590C",
        icon: "food",
        id: "cat-1",
        name: "Food",
      },
    ],
  },
};

const visitedPage = {
  items: [
    {
      countryCode: "PT",
      destinationName: "Lisbon",
      id: "place-2",
      name: "Torre de Belém",
      tripId: "trip-1",
      tripName: "Portugal trip",
      visit: { rating: 4, recommend: true, visitedOn: "2027-04-14" },
    },
  ],
  lookups: { categories: [] },
  nextCursor: null,
};

const placeCategories = {
  items: [
    {
      archived: false,
      color: "#E8590C",
      icon: "food",
      id: "cat-1",
      name: "Food",
      placeCount: 1,
    },
  ],
  readOnly: false,
  suggestions: [
    { color: "#0C8599", icon: "beach", key: "BEACH", name: "Beach" },
  ],
};

// Spec 150: the itinerary of a trip (full and summary).
const itineraryPage = {
  canWrite: true,
  counts: { days: 2, items: 2, outside: 0, planned: 1, toSchedule: 1 },
  days: [
    {
      date: "2027-04-12",
      items: [
        { id: "item-1", kind: "PLACE", placeId: "place-2", startTime: "09:30" },
        { id: "item-2", kind: "NOTE", title: "Check-out" },
      ],
      number: 1,
    },
    { date: "2027-04-13", items: [], number: 2 },
  ],
  lookups: {
    bookings: [],
    categories: [{ color: "#E8590C", icon: "food", id: "cat-1", name: "Food" }],
    places: [
      { id: "place-1", name: "Livraria Lello", priority: "MUST" },
      {
        id: "place-2",
        name: "Torre de Belém",
        priority: "WANT",
        visit: { visitedOn: "2027-04-14" },
      },
    ],
  },
  outside: [],
  toSchedule: ["place-1"],
};

const itinerarySummary = {
  canWrite: true,
  counts: itineraryPage.counts,
  dayCounts: { "2027-04-12": 2 },
  lookups: itineraryPage.lookups,
  preview: itineraryPage.days,
};

// Spec 151: the bookings of a trip (list and summary), one booking and the candidates of "Link existing".
const bookingItem = {
  confirmationCode: "HB-55120",
  end: { date: "2027-04-16", time: "11:00" },
  id: "book-1",
  itineraryDays: [2, 5],
  kind: "LODGING",
  outsideTrip: false,
  payAtProperty: false,
  payments: {
    approx: false,
    count: 1,
    leftToPay: 114000,
    paid: 228000,
    scheduled: 0,
  },
  start: { date: "2027-04-13", time: "15:00" },
  status: "CONFIRMED",
  title: "Hotel Alfama Lisboa",
  total: { amount: 342000, currency: "BRL" },
  travelers: { all: true },
};
const bookingTotals = {
  approx: false,
  count: 1,
  leftToPayBrl: 114000,
  paidBrl: 228000,
  payAtProperty: 0,
  toBook: 0,
  totalBrl: 342000,
};
const bookingsPage = {
  canWrite: true,
  items: [bookingItem],
  totals: bookingTotals,
};
const bookingsSummary = {
  canWrite: true,
  preview: [bookingItem],
  totals: bookingTotals,
};
// Spec 152: no attachments yet.
const bookingAttachments = {
  canWrite: true,
  items: [
    {
      contentType: "application/pdf",
      createdAt: "2027-01-10T14:02:11Z",
      extension: "pdf",
      id: "att-1",
      name: "Boarding pass",
      position: 0,
      sizeBytes: 188416,
    },
  ],
  limits: {
    imageMaxSide: 2400,
    maxBytes: 15728640,
    maxPerBooking: 10,
    quota: { limitBytes: 1073741824, usedBytes: 188416, warn: false },
  },
};
const bookingDetail = {
  canWrite: true,
  item: bookingItem,
  payments: [
    {
      approx: false,
      canUnlink: true,
      currency: "BRL",
      date: "2027-04-02",
      description: "Hotel deposit",
      groupId: "tx-1",
      groupType: "SINGLE",
      readOnly: false,
      state: "PAID",
      value: 228000,
      valueInBooking: 228000,
    },
  ],
};
const bookingCandidates = {
  items: [
    {
      currency: "BRL",
      date: "2027-04-03",
      description: "Taxi",
      groupId: "tx-2",
      groupType: "SINGLE",
      inTrip: true,
      value: 5000,
    },
  ],
  nextCursor: null,
};

// Spec 158: the weather of a trip and the candidate cities of a destination.
const weatherPage = {
  cityMode: "DESTINATION",
  days: [
    {
      condition: "RAIN",
      date: "2027-02-12",
      destinationId: "d-1",
      kind: "FORECAST",
      max: 15,
      min: 10,
      periods: [{ key: "MORNING", rainChance: 60, temp: 11 }],
      rainChance: 80,
    },
    {
      condition: "CLOUDY",
      date: "2027-02-21",
      destinationId: "d-1",
      forecastFrom: "2027-02-05",
      kind: "TYPICAL",
      max: 14,
      maxRange: [11, 18],
      min: 7,
      precipitationMm: 2.8,
      rainChance: 45,
      windMaxKmh: 22,
      years: [2016, 2025],
    },
  ],
  destinations: [
    {
      countryCode: "PT",
      geoLabel: "Lisboa, Lisboa, Portugal",
      geoStatus: "RESOLVED",
      id: "d-1",
      name: "Lisbon",
    },
  ],
  fetchedAt: "2027-02-01T11:00:00.000Z",
  stale: false,
  summaries: [
    {
      days: 1,
      destinationId: "d-1",
      kind: "FORECAST",
      max: 15,
      min: 10,
      rainDays: 1,
    },
  ],
  truncated: false,
  unavailable: false,
};
const cityCandidates = {
  items: [
    {
      name: "Santiago",
      region: "Metropolitana",
      sourceId: 1,
      timezone: "America/Santiago",
    },
    {
      name: "Santiago",
      region: "Coquimbo",
      sourceId: 2,
      timezone: "America/Santiago",
    },
  ],
  selectedSourceId: 1,
};

// Spec 159: the split of a trip and its items.
const splitPage = {
  available: true,
  counts: { guestExpenses: 0, ours: 0, shared: 1, undecided: 1 },
  defaultRule: "EQUAL_ALL",
  enabled: true,
  groups: [
    {
      key: "HOUSEHOLD",
      name: null,
      net: 5000,
      paid: 10000,
      share: 5000,
      travelerIds: ["tr-1"],
    },
    {
      key: "TRAVELER:tr-2",
      name: null,
      net: -5000,
      paid: 0,
      share: 5000,
      travelerIds: ["tr-2"],
    },
  ],
  missingRate: [],
  people: [
    { paid: 10000, share: 5000, travelerId: "tr-1" },
    { paid: 0, share: 5000, travelerId: "tr-2" },
  ],
  totals: {
    divided: 10000,
    estimatedCount: 0,
    householdCost: 5000,
    paidByOthers: 0,
    projectedShared: 0,
  },
};
const splitItems = {
  items: [
    {
      amountBrl: 10000,
      amountsAdjusted: false,
      categoryId: null,
      date: "2027-04-13",
      description: "Dinner",
      estimated: false,
      mode: "EQUAL",
      ourShare: 5000,
      parts: null,
      payer: "HOUSEHOLD",
      people: [
        { amount: null, part: 5000, travelerId: "tr-1", weight: null },
        { amount: null, part: 5000, travelerId: "tr-2", weight: null },
      ],
      projected: false,
      state: "SHARED",
      target: { id: "tx-1", kind: "TRANSACTION" },
    },
  ],
  nextCursor: null,
};

export {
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
};
