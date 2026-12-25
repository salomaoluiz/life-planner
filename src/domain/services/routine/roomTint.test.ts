import { NO_ROOM_COLOR, roomTint } from "./roomTint";

it.each([
  ["#C2410C", "#FFEDE0"],
  ["#0E7490", "#E0F5F9"],
  ["#6D28D9", "#F1EAFE"],
  ["#B42318", "#FEECEB"],
  ["#15803D", "#E5F6EA"],
  ["#047857", "#E3F5EE"],
  ["#475467", "#EEF0F3"],
])("SHOULD use the exact seed tint of %s", (color, tint) => {
  expect(roomTint(color)).toBe(tint);
});

it("SHOULD match the seed color whatever its letter case", () => {
  expect(roomTint("#c2410c")).toBe("#FFEDE0");
});

it("SHOULD mix any other color 10% over white", () => {
  expect(roomTint("#000000")).toBe("#E6E6E6");
  expect(roomTint("#FFFFFF")).toBe("#FFFFFF");
  expect(roomTint("#3F4AC0")).toBe("#ECEDF9");
});

it("SHOULD fall back to the neutral tint for something that is not a hex color", () => {
  expect(roomTint("red")).toBe(roomTint(NO_ROOM_COLOR));
  expect(roomTint("")).toBe("#EEF0F3");
});
