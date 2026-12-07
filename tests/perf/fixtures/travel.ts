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
  counts: { cancelled: 0, inProgress: 0, past: 0, upcoming: 1 },
  items: [tripItem],
  nextCursor: null,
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

export { placeCategories, placesPage, tripItem, tripsPage, visitedPage };
