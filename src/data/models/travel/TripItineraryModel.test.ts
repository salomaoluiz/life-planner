import TripItineraryModel from "./TripItineraryModel";

describe("TripItineraryModel", () => {
  it("SHOULD map the days, the items, the outside groups AND the lookups", () => {
    const page = TripItineraryModel.toItinerary({
      canWrite: true,
      counts: { days: 1, items: 1, outside: 1, planned: 1, toSchedule: 1 },
      days: [
        {
          date: "2027-04-12",
          destinationId: "d1",
          items: [
            {
              endTime: "12:00",
              id: "i1",
              kind: "PLACE",
              notes: "tickets",
              placeId: "p1",
              startTime: "11:00",
            },
          ],
          number: 1,
          title: "Arrival",
        },
      ],
      lookups: {
        categories: [
          { color: "#E8590C", icon: "food", id: "c1", name: "Food" },
        ],
        places: [
          {
            categoryId: "c1",
            id: "p1",
            name: "Lello",
            priority: "MUST",
            visit: { visitedOn: "2027-04-12" },
          },
        ],
      },
      outside: [
        {
          date: "2027-05-02",
          items: [{ id: "i2", kind: "NOTE", title: "Lunch" }],
        },
      ],
      toSchedule: ["p2"],
    });

    expect(page.days[0]).toEqual({
      date: "2027-04-12",
      destinationId: "d1",
      items: [
        {
          endTime: "12:00",
          id: "i1",
          kind: "PLACE",
          notes: "tickets",
          placeId: "p1",
          startTime: "11:00",
          title: undefined,
        },
      ],
      number: 1,
      title: "Arrival",
    });
    expect(page.places[0]).toMatchObject({
      categoryId: "c1",
      name: "Lello",
      visitedOn: "2027-04-12",
    });
    expect(page.categories[0]).toMatchObject({ archived: false, name: "Food" });
    expect(page.outside[0].items[0].title).toBe("Lunch");
    expect(page.toSchedule).toEqual(["p2"]);
  });

  it("SHOULD map the summary with and without the tomorrow line", () => {
    const base = {
      counts: { days: 1, items: 0, outside: 0, planned: 0, toSchedule: 0 },
      dayCounts: { "2027-04-12": 2 },
      lookups: { categories: [], places: [] },
      preview: [],
    };

    expect(
      TripItineraryModel.toSummary({
        ...base,
        tomorrowFirst: { name: "Train", startTime: "09:00" },
      }).tomorrowFirst,
    ).toEqual({ name: "Train", startTime: "09:00" });

    const bare = TripItineraryModel.toSummary({ counts: base.counts });

    expect(bare.tomorrowFirst).toBeUndefined();
    expect(bare.dayCounts).toEqual({});
    expect(bare.canWrite).toBe(true);
  });

  it("SHOULD map a day order, a write result AND an empty saved day", () => {
    expect(TripItineraryModel.toDay({ date: "2027-04-12" })).toEqual({
      date: "2027-04-12",
      items: [],
    });
    expect(
      TripItineraryModel.toWriteMove({
        days: [{ date: "2027-04-12", items: ["i1"] }],
        item: { id: "i1", kind: "NOTE" },
      }).days,
    ).toEqual([{ date: "2027-04-12", items: ["i1"] }]);
    expect(TripItineraryModel.toSavedDay({})).toBeNull();
  });
});
