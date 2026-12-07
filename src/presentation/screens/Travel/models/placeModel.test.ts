import {
  PlacePriority,
  TripPlace,
} from "@domain/entities/travel/TripPlaceEntities";

import {
  buildMapsUrl,
  categoryOf,
  defaultVisitDate,
  filterPlaces,
  groupPlaces,
  nameFromMapsUrl,
  parseCostInput,
  placeMeta,
  searchCategories,
  stars,
  startIndexes,
} from "./placeModel";

function place(id: string, over: Partial<TripPlace> = {}): TripPlace {
  return { id, name: id, priority: PlacePriority.WANT, ...over };
}

describe("buildMapsUrl", () => {
  it("SHOULD open the saved link", () => {
    expect(
      buildMapsUrl(
        { mapsUrl: "https://maps.app.goo.gl/x", name: "Lello" },
        { country: "Portugal" },
      ),
    ).toBe("https://maps.app.goo.gl/x");
  });

  it("SHOULD search the name, the destination and the country WHEN there is no link", () => {
    expect(
      buildMapsUrl(
        { name: "Torre de Belém" },
        { country: "Portugal", destination: "Lisbon" },
      ),
    ).toBe(
      "https://www.google.com/maps/search/?api=1&query=Torre%20de%20Bel%C3%A9m%2C%20Lisbon%2C%20Portugal",
    );
  });

  it("SHOULD add the address AND skip what is empty", () => {
    expect(
      buildMapsUrl({ address: " Rua A ", name: "Lello" }, { destination: "" }),
    ).toBe(
      "https://www.google.com/maps/search/?api=1&query=Lello%2C%20Rua%20A",
    );
  });
});

describe("nameFromMapsUrl", () => {
  it("SHOULD read the name of a long place link", () => {
    expect(
      nameFromMapsUrl(
        "https://www.google.com/maps/place/Livraria+Lello/@41.14,-8.61,17z",
      ),
    ).toEqual({ kind: "long", name: "Livraria Lello" });
    expect(
      nameFromMapsUrl("https://www.google.com/maps/place/Torre+de+Bel%C3%A9m/"),
    ).toEqual({ kind: "long", name: "Torre de Belém" });
  });

  it("SHOULD cut a long name to 80 characters", () => {
    const result = nameFromMapsUrl(
      `https://www.google.com/maps/place/${"a".repeat(120)}/`,
    );

    expect(result.name).toHaveLength(80);
  });

  it("SHOULD keep a short link without a name", () => {
    expect(nameFromMapsUrl("https://maps.app.goo.gl/abc")).toEqual({
      kind: "short",
    });
    expect(nameFromMapsUrl("https://goo.gl/maps/abc")).toEqual({
      kind: "short",
    });
  });

  it("SHOULD say nothing for another link or a text that is not a link", () => {
    expect(nameFromMapsUrl("https://www.google.com/maps?q=x")).toEqual({
      kind: "none",
    });
    expect(nameFromMapsUrl("not a link")).toEqual({ kind: "none" });
  });
});

describe("filterPlaces AND groupPlaces", () => {
  const list = [
    place("Lello", {
      categoryId: "c1",
      destinationId: "d2",
      priority: PlacePriority.MUST,
    }),
    place("Belém", {
      destinationId: "d1",
      visit: { visitedOn: "2027-04-14" },
    }),
    place("Ribeira", { destinationId: "d2" }),
    place("Loose"),
  ];

  it("SHOULD filter by tab, category, priority and the name (no accents, any case)", () => {
    function run(filters: object): string[] {
      return filterPlaces(list, { q: "", tab: "all", ...filters }).map(
        (item) => item.id,
      );
    }

    expect(run({ tab: "todo" })).toEqual(["Lello", "Ribeira", "Loose"]);
    expect(run({ tab: "done" })).toEqual(["Belém"]);
    expect(run({ categoryId: "c1" })).toEqual(["Lello"]);
    expect(run({ priority: PlacePriority.WANT })).toEqual([
      "Belém",
      "Ribeira",
      "Loose",
    ]);
    expect(run({ q: "BELEM" })).toEqual(["Belém"]);
  });

  it("SHOULD group by destination in the trip order, then no destination, ordered by priority and name", () => {
    const groups = groupPlaces(list, [
      { countryCode: "PT", id: "d1", name: "Lisbon" },
      { countryCode: "PT", id: "d2", name: "Porto" },
      { countryCode: "PT", id: "d3", name: "Faro" },
    ]);

    expect(
      groups.map((group) => [group.title, group.places.map((p) => p.id)]),
    ).toEqual([
      ["Lisbon", ["Belém"]],
      ["Porto", ["Lello", "Ribeira"]],
      [undefined, ["Loose"]],
    ]);
    expect(groups[2].key).toBe("none");
  });

  it("SHOULD send a place of a removed destination to no destination", () => {
    const groups = groupPlaces([place("x", { destinationId: "gone" })], []);

    expect(groups).toEqual([
      { key: "none", places: [place("x", { destinationId: "gone" })] },
    ]);
  });
});

describe("other helpers", () => {
  it("SHOULD propose today inside the trip AND the end date once it ended", () => {
    const trip = { endDate: "2027-04-26", startDate: "2027-04-12" };

    expect(defaultVisitDate(trip, "2027-04-14")).toBe("2027-04-14");
    expect(defaultVisitDate(trip, "2027-05-30")).toBe("2027-04-26");
    expect(defaultVisitDate(trip, "2027-04-01")).toBe("2027-04-01");
  });

  it("SHOULD build the meta line, the stars AND find a category", () => {
    expect(placeMeta(["Food", undefined, "9-19"])).toBe("Food · 9-19");
    expect(stars(4)).toBe("★★★★");
    expect(stars()).toBe("");
    expect(
      categoryOf({ categoryId: "c1" }, [
        {
          archived: false,
          color: "#111111",
          icon: "food",
          id: "c1",
          name: "Food",
        },
      ])?.name,
    ).toBe("Food");
  });

  it("SHOULD search categories ignoring accents AND parse a typed cost", () => {
    expect(
      searchCategories([{ name: "Vinícolas" }, { name: "Food" }], "VINICO"),
    ).toEqual([{ name: "Vinícolas" }]);
    expect(searchCategories([{ name: "Food" }], "")).toHaveLength(1);
    expect(parseCostInput("15,50", 2)).toBe(1550);
    expect(parseCostInput("1500", 0)).toBe(1500);
    expect(parseCostInput("", 2)).toBeUndefined();
    expect(parseCostInput("abc", 2)).toBeUndefined();
  });
});

describe("startIndexes", () => {
  it("SHOULD number the cards across the groups", () => {
    expect(startIndexes([2, 0, 3])).toEqual([0, 2, 2]);
    expect(startIndexes([])).toEqual([]);
  });
});
