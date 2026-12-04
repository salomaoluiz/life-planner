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

export { tripItem, tripsPage };
