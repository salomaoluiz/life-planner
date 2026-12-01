import { parsePriceCents } from "./useBrandFormViewModel";

it.each([
  ["4,29", 429],
  ["4.29", 429],
  [" 10 ", 1000],
  ["0", 0],
])("SHOULD read %s as %i cents", (text, cents) => {
  expect(parsePriceCents(text)).toBe(cents);
});

it.each(["", "  ", "abc", "-1"])("SHOULD read %p as no price", (text) => {
  expect(parsePriceCents(text)).toBeUndefined();
});
