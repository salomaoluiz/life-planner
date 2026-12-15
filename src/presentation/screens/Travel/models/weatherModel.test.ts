import {
  ForecastWeatherDay,
  TripWeather,
  TypicalWeatherDay,
  WeatherDay,
} from "@domain/entities/travel/TripWeatherEntities";

import {
  cityName,
  cityOptions,
  dayOf,
  forecastText,
  hoursSince,
  isRainy,
  packingWeatherHint,
  tempText,
  todayAndTomorrow,
} from "./weatherModel";

function forecast(
  date: string,
  over: Partial<ForecastWeatherDay> = {},
): ForecastWeatherDay {
  return {
    condition: "CLOUDY",
    date,
    destinationId: "lis",
    kind: "FORECAST",
    max: 18,
    min: 12,
    periods: [],
    ...over,
  };
}
const typical: TypicalWeatherDay = {
  condition: "CLOUDY",
  date: "2027-02-21",
  destinationId: "por",
  forecastFrom: "2027-02-05",
  kind: "TYPICAL",
  max: 14,
  maxRange: [11, 18],
  min: 7,
  precipitationMm: 2.8,
  rainChance: 90,
  windMaxKmh: 22,
  years: [2016, 2025],
};
const destinations = [
  {
    countryCode: "PT",
    geoStatus: "RESOLVED" as const,
    id: "lis",
    name: "Lisbon",
  },
  {
    countryCode: "PT",
    geoStatus: "RESOLVED" as const,
    id: "por",
    name: "Porto",
  },
];

describe("isRainy", () => {
  it("SHOULD be rainy WHEN the chance is 50% or more OR it rains 2 mm", () => {
    expect(isRainy(forecast("d", { rainChance: 50 }))).toBe(true);
    expect(isRainy(forecast("d", { precipitationMm: 2 }))).toBe(true);
    expect(
      isRainy(forecast("d", { precipitationMm: 1.9, rainChance: 49 })),
    ).toBe(false);
  });
});

describe("packingWeatherHint", () => {
  it("SHOULD give rain days, the coldest night with its city AND the heat, from forecast days only", () => {
    const days: WeatherDay[] = [
      forecast("2027-02-10", { rainChance: 80 }),
      forecast("2027-02-11", { rainChance: 60 }),
      forecast("2027-02-12", { precipitationMm: 3 }),
      forecast("2027-02-13", { destinationId: "por", min: 6 }),
      forecast("2027-02-14", { max: 33 }),
      typical,
    ];

    expect(packingWeatherHint(days, destinations)).toEqual({
      cold: { city: "Porto", min: 6 },
      hot: { max: 33 },
      rainDays: 3,
    });
  });

  it("SHOULD be empty for typical days only, a mild week OR a day without weather", () => {
    expect(packingWeatherHint([typical], destinations)).toBeNull();
    expect(
      packingWeatherHint(
        [
          forecast("2027-02-10"),
          { date: "2027-02-11", kind: "NONE", reason: "NO_CITY" },
        ],
        destinations,
      ),
    ).toBeNull();
  });

  it("SHOULD not call 10 °C cold nor 30 °C hot", () => {
    expect(
      packingWeatherHint([forecast("d", { max: 30, min: 10 })], destinations),
    ).toBeNull();
  });
});

describe("todayAndTomorrow", () => {
  it("SHOULD find the two days by date AND leave a missing one out", () => {
    const days: WeatherDay[] = [forecast("2027-02-10"), forecast("2027-02-11")];

    expect(todayAndTomorrow(days, "2027-02-10")).toEqual({
      today: days[0],
      tomorrow: days[1],
    });
    expect(todayAndTomorrow(days, "2027-02-11")).toEqual({
      today: days[1],
      tomorrow: undefined,
    });
    expect(todayAndTomorrow([], "2027-02-11")).toEqual({
      today: undefined,
      tomorrow: undefined,
    });
  });

  it("SHOULD treat a day without weather as missing", () => {
    const none: WeatherDay = {
      date: "2027-02-10",
      kind: "NONE",
      reason: "NO_CITY",
    };

    expect(todayAndTomorrow([none], "2027-02-10").today).toBeUndefined();
  });
});

describe("dayOf and cityName", () => {
  it("SHOULD find a day by date AND a city by destination", () => {
    const day = forecast("2027-02-10");

    expect(dayOf([day], "2027-02-10")).toBe(day);
    expect(dayOf([day], "2027-02-11")).toBeUndefined();
    expect(cityName("por", destinations)).toBe("Porto");
    expect(cityName("x", destinations)).toBe("");
    expect(cityName(undefined, destinations)).toBe("");
  });
});

describe("tempText and forecastText", () => {
  it("SHOULD mark typical temperatures with ~", () => {
    expect(tempText(forecast("d", { max: 15, min: 10 }))).toEqual({
      max: "15°",
      min: "10°",
    });
    expect(tempText(typical)).toEqual({ max: "~14°", min: "~7°" });
    expect(forecastText(forecast("d", { max: 15, min: 10 }))).toBe("15° / 10°");
    expect(forecastText(typical)).toBe("~14° / ~7°");
  });
});

describe("hoursSince", () => {
  it("SHOULD round down the hours WITHOUT going below 0 AND be undefined without a time", () => {
    const now = new Date("2027-02-01T12:00:00Z");

    expect(hoursSince("2027-02-01T05:10:00Z", now)).toBe(6);
    expect(hoursSince("2027-02-01T12:30:00Z", now)).toBe(0);
    expect(hoursSince(undefined, now)).toBeUndefined();
  });
});

describe("cityOptions", () => {
  function weather(over: Partial<TripWeather> = {}): TripWeather {
    return {
      cityMode: "DESTINATION",
      days: [],
      destinations,
      stale: false,
      summaries: [],
      truncated: false,
      unavailable: false,
      ...over,
    };
  }

  it("SHOULD offer the itinerary first only WHEN it has cities AND one option per located destination", () => {
    expect(cityOptions(weather(), true).map((option) => option.key)).toEqual([
      "ITINERARY",
      "lis",
      "por",
    ]);
    expect(cityOptions(weather(), false).map((option) => option.key)).toEqual([
      "lis",
      "por",
    ]);
  });

  it("SHOULD skip a destination without a weather city", () => {
    const options = cityOptions(
      weather({
        destinations: [
          ...destinations,
          { countryCode: "PT", geoStatus: "NOT_FOUND", id: "vb", name: "Vila" },
        ],
      }),
      false,
    );

    expect(options.map((option) => option.key)).toEqual(["lis", "por"]);
  });
});
