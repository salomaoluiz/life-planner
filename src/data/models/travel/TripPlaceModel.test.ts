import TripPlaceModel from "./TripPlaceModel";

describe("TripPlaceModel", () => {
  it("SHOULD map a place with every optional field, the cost AND the visit", () => {
    expect(
      TripPlaceModel.toPlace({
        address: "Rua A",
        categoryId: "c1",
        cost: { amount: 1500, currency: "EUR" },
        destinationId: "d1",
        id: "p1",
        mapsUrl: "https://maps.app.goo.gl/x",
        name: "Lello",
        notes: "n",
        openingHours: "9-19",
        priority: "MUST",
        visit: { rating: 5, recommend: true, visitedOn: "2027-04-20" },
      }),
    ).toEqual({
      address: "Rua A",
      categoryId: "c1",
      cost: { amount: 1500, currency: "EUR" },
      destinationId: "d1",
      id: "p1",
      mapsUrl: "https://maps.app.goo.gl/x",
      name: "Lello",
      notes: "n",
      openingHours: "9-19",
      priority: "MUST",
      visit: { rating: 5, recommend: true, visitedOn: "2027-04-20" },
    });
  });

  it("SHOULD leave out what the API omits", () => {
    const place = TripPlaceModel.toPlace({
      id: "p1",
      name: "Lello",
      priority: "WANT",
      visit: { visitedOn: "2027-04-20" },
    });

    expect(place.cost).toBeUndefined();
    expect(place.address).toBeUndefined();
    expect(place.visit).toEqual({
      rating: undefined,
      recommend: undefined,
      visitedOn: "2027-04-20",
    });
  });

  it("SHOULD map the page with the counts, the estimate, the lookups AND the write permission", () => {
    const page = TripPlaceModel.toPage({
      canWrite: false,
      counts: { must: 1, total: 2, visited: 0 },
      estimate: {
        brl: 13180,
        missing: [{ amount: 4000, currency: "EUR" }],
        stillToVisit: false,
      },
      items: [],
      lookups: {
        categories: [
          {
            archived: true,
            color: "#E8590C",
            icon: "food",
            id: "c1",
            name: "Food",
          },
        ],
      },
    });

    expect(page.canWrite).toBe(false);
    expect(page.estimate).toEqual({
      brl: 13180,
      missing: [{ amount: 4000, currency: "EUR" }],
      stillToVisit: false,
    });
    expect(page.categories[0].archived).toBe(true);
  });

  it("SHOULD default a page that has no estimate, lookups or items", () => {
    const page = TripPlaceModel.toPage({
      counts: { must: 0, total: 0, visited: 0 },
    });

    expect(page).toMatchObject({
      canWrite: true,
      categories: [],
      estimate: undefined,
      items: [],
    });
  });

  it("SHOULD map the visited page, the write result AND the categories", () => {
    expect(
      TripPlaceModel.toVisitedPage({
        items: [
          {
            categoryId: "c1",
            countryCode: "PT",
            destinationName: "Porto",
            id: "p1",
            name: "Lello",
            notes: "Great",
            tripId: "t1",
            tripName: "Portugal",
            visit: { visitedOn: "2027-04-20" },
          },
        ],
      }),
    ).toMatchObject({
      items: [{ categoryId: "c1", tripName: "Portugal" }],
      nextCursor: null,
    });
    expect(
      TripPlaceModel.toWrite({
        item: { id: "p1", name: "x", priority: "WANT" },
        lookups: { categories: [] },
      }).item.id,
    ).toBe("p1");

    const result = TripPlaceModel.toCategories({
      items: [
        {
          archived: false,
          color: "#1",
          icon: "food",
          id: "c1",
          name: "Food",
          placeCount: 3,
          suggestionKey: "FOOD",
        },
      ],
      readOnly: true,
      suggestions: [
        { color: "#2", icon: "beach", key: "BEACH", name: "Beach" },
      ],
    });

    expect(result.items[0]).toMatchObject({
      placeCount: 3,
      suggestionKey: "FOOD",
    });
    expect(result.readOnly).toBe(true);
    expect(result.suggestions[0].key).toBe("BEACH");
    expect(TripPlaceModel.toCategories({})).toEqual({
      items: [],
      readOnly: false,
      suggestions: [],
    });
  });
});
