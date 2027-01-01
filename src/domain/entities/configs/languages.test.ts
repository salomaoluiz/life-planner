import {
  AVAILABLE_LANGUAGES,
  isLanguage,
  resolveDeviceLanguage,
} from "./languages";

it("SHOULD list the two languages", () => {
  expect(AVAILABLE_LANGUAGES).toEqual(["en-US", "pt-BR"]);
});

it("SHOULD accept only the available languages", () => {
  expect(isLanguage("pt-BR")).toBe(true);
  expect(isLanguage("en-US")).toBe(true);
  expect(isLanguage("fr-FR")).toBe(false);
  expect(isLanguage(undefined)).toBe(false);
  expect(isLanguage(null)).toBe(false);
});

it.each([
  ["pt-BR", "pt-BR"],
  ["pt-PT", "pt-BR"],
  ["PT", "pt-BR"],
  ["en-GB", "en-US"],
  ["fr-FR", "en-US"],
  [undefined, "en-US"],
])("SHOULD resolve the device tag %s to %s", (tag, expected) => {
  expect(resolveDeviceLanguage(tag)).toBe(expected);
});
