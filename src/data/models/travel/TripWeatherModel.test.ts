import TripWeatherModel from "./TripWeatherModel";

describe("TripWeatherModel.toWeather", () => {
  it("SHOULD map a forecast, a typical and an empty day AND the summaries", () => {
    const weather = TripWeatherModel.toWeather({
      cityMode: "ITINERARY",
      days: [
        {
          condition: "RAIN",
          date: "2027-02-12",
          destinationId: "d1",
          kind: "FORECAST",
          max: 15,
          min: 10,
          periods: [
            { key: "MORNING", rainChance: 60, temp: 11 },
            { key: "LUNCH", temp: 1 },
          ],
          rainChance: 80,
          sunrise: "07:31",
        },
        {
          condition: "WHATEVER",
          date: "2027-02-21",
          destinationId: "d1",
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
        { date: "2027-02-23", kind: "NONE", reason: "UNAVAILABLE" },
        { date: "2027-02-24", kind: "?" },
      ],
      destinations: [
        {
          countryCode: "PT",
          geoLabel: "Lisboa, Lisboa, Portugal",
          geoStatus: "RESOLVED",
          id: "d1",
          name: "Lisboa",
        },
        { countryCode: "PT", geoStatus: "weird", id: "d2", name: "Porto" },
      ],
      fetchedAt: "2027-02-01T11:00:00.000Z",
      stale: true,
      summaries: [
        {
          days: 7,
          destinationId: "d1",
          kind: "FORECAST",
          max: 18,
          min: 9,
          rainDays: 2,
        },
      ],
      truncated: true,
      unavailable: false,
    });

    expect(weather.cityMode).toBe("ITINERARY");
    expect(weather.days[0]).toMatchObject({
      kind: "FORECAST",
      max: 15,
      periods: [{ key: "MORNING", rainChance: 60, temp: 11 }],
      sunrise: "07:31",
    });
    expect(weather.days[1]).toMatchObject({
      condition: "CLOUDY",
      forecastFrom: "2027-02-05",
      kind: "TYPICAL",
      maxRange: [11, 18],
      years: [2016, 2025],
    });
    expect(weather.days[2]).toEqual({
      date: "2027-02-23",
      destinationId: undefined,
      kind: "NONE",
      reason: "UNAVAILABLE",
    });
    expect(weather.days[3]).toMatchObject({ kind: "NONE", reason: "NO_CITY" });
    expect(weather.destinations[0].geoLabel).toBe("Lisboa, Lisboa, Portugal");
    expect(weather.destinations[1].geoStatus).toBe("PENDING");
    expect(weather).toMatchObject({
      fetchedAt: "2027-02-01T11:00:00.000Z",
      stale: true,
      truncated: true,
    });
    expect(weather.summaries[0]).toMatchObject({ rainDays: 2 });
  });

  it("SHOULD read the error reason AND ignore an unknown one", () => {
    expect(TripWeatherModel.toWeather({ error: "CIRCUIT_OPEN" }).error).toBe(
      "CIRCUIT_OPEN",
    );
    expect(
      TripWeatherModel.toWeather({ error: "weird" }).error,
    ).toBeUndefined();
  });

  it("SHOULD be tolerant WITH an empty body", () => {
    expect(TripWeatherModel.toWeather({})).toEqual({
      cityMode: "DESTINATION",
      days: [],
      destinations: [],
      error: undefined,
      fetchedAt: undefined,
      stale: false,
      summaries: [],
      truncated: false,
      unavailable: false,
    });
  });
});

describe("TripWeatherModel.toCandidates", () => {
  it("SHOULD map the candidates, the typical climate AND the selected id", () => {
    expect(
      TripWeatherModel.toCandidates({
        items: [
          {
            elevation: 570,
            name: "Santiago",
            region: "Metropolitana",
            sourceId: 3117735,
            timezone: "America/Santiago",
            typical: { max: 29, min: 13, month: "2027-03" },
          },
          { name: "Other", sourceId: 2, timezone: "x" },
        ],
        selectedSourceId: 3117735,
      }),
    ).toEqual({
      items: [
        {
          elevation: 570,
          name: "Santiago",
          region: "Metropolitana",
          sourceId: 3117735,
          timezone: "America/Santiago",
          typical: { max: 29, min: 13, month: "2027-03" },
        },
        {
          elevation: undefined,
          name: "Other",
          region: undefined,
          sourceId: 2,
          timezone: "x",
          typical: undefined,
        },
      ],
      selectedSourceId: 3117735,
    });
    expect(TripWeatherModel.toCandidates({}).items).toEqual([]);
  });
});
