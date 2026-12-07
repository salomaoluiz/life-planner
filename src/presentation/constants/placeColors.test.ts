import {
  NEW_PLACE_CATEGORY_COLOR,
  NEW_PLACE_CATEGORY_ICON,
  PLACE_COLORS,
} from "./placeColors";

it("SHOULD offer 12 distinct swatches in the #RRGGBB form the API stores", () => {
  expect(PLACE_COLORS).toHaveLength(12);
  expect(new Set(PLACE_COLORS).size).toBe(12);
  PLACE_COLORS.forEach((color) => expect(color).toMatch(/^#[0-9A-F]{6}$/));
});

it("SHOULD start a category created from the picker with one of the swatches", () => {
  expect(PLACE_COLORS).toContain(NEW_PLACE_CATEGORY_COLOR);
  expect(NEW_PLACE_CATEGORY_ICON).toBe("tour");
});
