import { COUNTRIES } from "@domain/entities/travel/Countries";

import {
  countryName,
  DESTINATION_CURRENCIES,
  searchCountries,
  suggestedCurrency,
} from "./countries";

it("SHOULD bundle 249 countries with Brazil first", () => {
  expect(COUNTRIES).toHaveLength(249);
  expect(COUNTRIES[0].code).toBe("BR");
});

it("SHOULD name a country in the language, falling back to the code", () => {
  expect(countryName("PT", "en-US")).toBe("Portugal");
  expect(countryName("US", "pt-BR")).toBe("Estados Unidos");
  expect(countryName("ZZ", "en-US")).toBe("ZZ");
});

it("SHOULD search by name ignoring case and accents in the current language", () => {
  expect(searchCountries("portu", "en-US").map((item) => item.code)).toEqual([
    "PT",
  ]);
  expect(searchCountries("JAPAO", "pt-BR").map((item) => item.code)).toEqual([
    "JP",
  ]);
  expect(searchCountries("", "en-US")).toHaveLength(249);
  expect(searchCountries("zzzz", "en-US")).toEqual([]);
});

it("SHOULD suggest only a supported destination currency (spec 145 FR 14)", () => {
  expect(DESTINATION_CURRENCIES).toEqual([
    "USD",
    "EUR",
    "GBP",
    "ARS",
    "CLP",
    "UYU",
    "MXN",
    "CAD",
    "CHF",
    "JPY",
  ]);
  expect(suggestedCurrency("PT")).toBe("EUR");
  expect(suggestedCurrency("US")).toBe("USD");
  expect(suggestedCurrency("AR")).toBe("ARS");
  expect(suggestedCurrency("GB")).toBe("GBP");
  expect(suggestedCurrency("BO")).toBeUndefined();
  expect(suggestedCurrency("BR")).toBeUndefined();
  expect(suggestedCurrency("ZZ")).toBeUndefined();
});
