import { SUPPORTED_CURRENCIES } from "@domain/entities/financial/Currency";
import { COUNTRIES, CountryEntry } from "@domain/entities/travel/Countries";

// Spec 145 FR 14: every finance currency but BRL (BRL is "no destination currency").
const DESTINATION_CURRENCIES: string[] = SUPPORTED_CURRENCIES.filter(
  (code) => code !== "BRL",
);

function countryName(code: string, languageTag: string): string {
  const entry = COUNTRIES.find((item) => item.code === code);

  return entry ? nameOf(entry, languageTag) : code;
}

// Accent and case insensitive, like the guest names of the API.
function fold(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function nameOf(entry: CountryEntry, languageTag: string): string {
  return languageTag.startsWith("pt") ? entry.ptBR : entry.enUS;
}

// FR 11: searchable by name in the current language; Brazil stays first, the rest follow the bundled order.
function searchCountries(query: string, languageTag: string) {
  const needle = fold(query);

  return COUNTRIES.filter(
    (entry) =>
      needle === "" || fold(nameOf(entry, languageTag)).includes(needle),
  ).map((entry) => ({ code: entry.code, name: nameOf(entry, languageTag) }));
}

// FR 13: the currency a country suggests, only when a destination can use it (not BRL, not unsupported).
function suggestedCurrency(code: string): string | undefined {
  const currency = COUNTRIES.find((item) => item.code === code)?.currency;

  return currency && DESTINATION_CURRENCIES.includes(currency)
    ? currency
    : undefined;
}

export {
  countryName,
  DESTINATION_CURRENCIES,
  searchCountries,
  suggestedCurrency,
};
