import {
  ItineraryDay,
  ItineraryItemKind,
  ItineraryPlace,
} from "@domain/entities/travel/TripItineraryEntities";
import { PlacePriority } from "@domain/entities/travel/TripPlaceEntities";

import {
  buildDayRouteUrl,
  cityLabel,
  dayHeading,
  dayPickerOrder,
  defaultTargetDay,
  groupToSchedule,
  insertAt,
  moveWithin,
  placeByTime,
  planDateChange,
  positionPreview,
  timeLabel,
  visitDateOfItem,
  weekdayShort,
} from "./itineraryModel";

function day(date: string, over: Partial<ItineraryDay> = {}): ItineraryDay {
  return { date, items: [], number: 1, ...over };
}
function item(id: string, over: Record<string, unknown> = {}) {
  return { id, kind: ItineraryItemKind.NOTE, title: id, ...over };
}
function place(id: string, over: Partial<ItineraryPlace> = {}): ItineraryPlace {
  return { id, name: id, priority: PlacePriority.WANT, ...over };
}

const destinations = [
  { countryCode: "PT", id: "d-1", name: "Lisbon" },
  { countryCode: "PT", id: "d-2", name: "Porto" },
  { countryCode: "PT", id: "d-3", name: "Sintra" },
];

describe("placeByTime", () => {
  const others = [
    { id: "a" },
    { id: "b", startTime: "09:00" },
    { id: "c" },
    { id: "d", startTime: "14:00" },
  ];

  it("SHOULD go before the first item that starts later", () => {
    expect(placeByTime(others, "11:00", 4)).toBe(3);
    expect(placeByTime(others, "08:00", 4)).toBe(1);
  });

  it("SHOULD go after the last timed item, after an equal time AND use the fallback", () => {
    expect(placeByTime(others, "18:00", 0)).toBe(4);
    expect(placeByTime(others, "09:00", 4)).toBe(3);
    expect(placeByTime([{ id: "a" }], "10:00", 1)).toBe(1);
    expect(placeByTime(others, undefined, 2)).toBe(2);
    expect(placeByTime([], "10:00", 0)).toBe(0);
  });
});

describe("buildDayRouteUrl", () => {
  function stop(p: ItineraryPlace) {
    return { country: "Portugal", destination: "Lisbon", place: p };
  }

  it("SHOULD give nothing for fewer than two places", () => {
    expect(buildDayRouteUrl([])).toBeNull();
    expect(buildDayRouteUrl([stop(place("a"))])).toBeNull();
    expect(buildDayRouteUrl([stop(place("a")), stop(place("a"))])).toBeNull();
  });

  it("SHOULD use origin, destination and waypoints joined by a pipe, with a text query", () => {
    const result = buildDayRouteUrl([
      stop(place("A", { address: "Rua 1" })),
      stop(place("B")),
      stop(place("C")),
    ]);

    expect(result?.url).toBe(
      "https://www.google.com/maps/dir/?api=1&origin=A%2C%20Rua%201%2C%20Lisbon%2C%20Portugal" +
        "&destination=C%2C%20Lisbon%2C%20Portugal&waypoints=B%2C%20Lisbon%2C%20Portugal&travelmode=",
    );
    expect(result?.truncated).toBe(false);
  });

  it("SHOULD prefer the lat,lng of a saved long link AND skip the same place twice in a row", () => {
    const result = buildDayRouteUrl([
      stop(
        place("A", {
          mapsUrl: "https://www.google.com/maps/place/A/@38.7,-9.1,17z",
        }),
      ),
      stop(place("A")),
      stop(place("B")),
    ]);

    expect(result?.url).toContain("origin=38.7%2C-9.1");
    expect(result?.url).not.toContain("waypoints");
  });

  it("SHOULD use the first 10 places and say it was cut", () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      stop(place(`P${index}`)),
    );
    const result = buildDayRouteUrl(many);

    expect(result?.truncated).toBe(true);
    expect(decodeURIComponent(result?.url ?? "")).toContain("destination=P9,");
  });
});

describe("cityLabel", () => {
  const places = [
    place("p1", { destinationId: "d-1" }),
    place("p2", { destinationId: "d-3" }),
    place("p3", { destinationId: "d-2" }),
  ];
  function withItems(...ids: string[]) {
    return ids.map((placeId) =>
      item(placeId, { kind: ItineraryItemKind.PLACE, placeId }),
    );
  }

  it("SHOULD show the chosen city", () => {
    expect(
      cityLabel({ destinationId: "d-2", items: [] }, places, destinations),
    ).toBe("Porto");
  });

  it("SHOULD list the cities of the places, distinct, up to two then +N", () => {
    expect(
      cityLabel({ items: withItems("p1", "p1", "p2") }, places, destinations),
    ).toBe("Lisbon · Sintra");
    expect(
      cityLabel({ items: withItems("p1", "p2", "p3") }, places, destinations),
    ).toBe("Lisbon · Sintra +1");
    expect(cityLabel({ items: [] }, places, destinations)).toBe("");
  });
});

describe("day pickers", () => {
  const days = [
    day("2027-04-14", { destinationId: "d-1" }),
    day("2027-04-15", { destinationId: "d-2" }),
    day("2027-04-16"),
  ];

  it("SHOULD default to today during the trip, else the first day of the city, else Day 1", () => {
    expect(defaultTargetDay(days, "2027-04-16")).toBe("2027-04-16");
    expect(
      defaultTargetDay(
        days,
        "2027-01-01",
        place("p", { destinationId: "d-2" }),
      ),
    ).toBe("2027-04-15");
    expect(defaultTargetDay(days, "2027-01-01", place("p"))).toBe("2027-04-14");
    expect(defaultTargetDay([], "2027-01-01")).toBeUndefined();
  });

  it("SHOULD list the matching days first in the picker", () => {
    const ordered = dayPickerOrder(
      days,
      [],
      place("p", { destinationId: "d-2" }),
    );

    expect(ordered.map((entry) => entry.date)).toEqual([
      "2027-04-15",
      "2027-04-14",
      "2027-04-16",
    ]);
    expect(dayPickerOrder(days, [], undefined)).toEqual(days);
  });
});

describe("groupToSchedule", () => {
  it("SHOULD group by destination in trip order then none, MUST first", () => {
    const places = [
      place("b", { destinationId: "d-2", priority: PlacePriority.MAYBE }),
      place("a", { destinationId: "d-2", priority: PlacePriority.MUST }),
      place("c", { destinationId: "d-1" }),
      place("x"),
      place("scheduled", { destinationId: "d-1" }),
    ];
    const groups = groupToSchedule(places, ["a", "b", "c", "x"], destinations);

    expect(
      groups.map((group) => [group.key, group.places.map((p) => p.id)]),
    ).toEqual([
      ["d-1", ["c"]],
      ["d-2", ["a", "b"]],
      ["none", ["x"]],
    ]);
  });
});

describe("list helpers", () => {
  it("SHOULD insert clamped, move within the day AND keep the item at the ends", () => {
    expect(insertAt(["a", "b"], "x", 1)).toEqual(["a", "x", "b"]);
    expect(insertAt(["a"], "x", 9)).toEqual(["a", "x"]);
    expect(moveWithin(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveWithin(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveWithin(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });

  it("SHOULD preview the neighbors of a timed item", () => {
    const others = [item("a", { startTime: "09:00" }), item("b")];
    const preview = positionPreview(others, "10:00");

    expect(preview.index).toBe(1);
    expect(preview.previous?.id).toBe("a");
    expect(preview.next?.id).toBe("b");
  });

  it("SHOULD propose the day of the item as the visit date", () => {
    expect(visitDateOfItem("2027-04-15")).toBe("2027-04-15");
  });
});

describe("labels", () => {
  it("SHOULD give the short weekday and the heading of a day", () => {
    expect(weekdayShort("2027-04-15", "en-US")).toBe("Thu");
    expect(dayHeading("2027-04-15", "en-US", "2027-01-01")).toBe("Thu, Apr 15");
  });

  it("SHOULD show the time range, the start or a dash", () => {
    expect(timeLabel({ endTime: "11:20", startTime: "08:10" })).toBe(
      "08:10–11:20",
    );
    expect(timeLabel({ startTime: "09:30" })).toBe("09:30");
    expect(timeLabel({})).toBe("—");
  });
});

describe("planDateChange", () => {
  const before = { endDate: "2027-04-22", startDate: "2027-04-14" };
  const counts = { "2027-04-14": 2, "2027-04-20": 1, "2027-04-22": 3 };

  it("SHOULD ask nothing without items or when nothing leaves the trip", () => {
    expect(
      planDateChange(
        before,
        { endDate: "2027-04-25", startDate: "2027-04-14" },
        {},
      ),
    ).toEqual({ kind: "none" });
    expect(
      planDateChange(
        before,
        { endDate: "2027-04-25", startDate: "2027-04-14" },
        counts,
      ),
    ).toEqual({ kind: "none" });
  });

  it("SHOULD offer to move together when the length is kept, counting what stays outside", () => {
    expect(
      planDateChange(
        before,
        { endDate: "2027-04-29", startDate: "2027-04-21" },
        counts,
      ),
    ).toEqual({ items: 6, keepOutside: 3, kind: "shift" });
  });

  it("SHOULD warn about the days that left the trip with items", () => {
    expect(
      planDateChange(
        before,
        { endDate: "2027-04-20", startDate: "2027-04-14" },
        counts,
      ),
    ).toEqual({ days: 1, items: 3, kind: "shrink" });
  });
});
