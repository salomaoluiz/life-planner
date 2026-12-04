import {
  coverFields,
  DEFAULT_TRIP_COLOR,
  DEFAULT_TRIP_ICON,
} from "./tripCover";

it("SHOULD share the defaults of the API AND build the cover fields", () => {
  expect(DEFAULT_TRIP_COLOR).toBe("#4F5BD5");
  expect(DEFAULT_TRIP_ICON).toBe("airplane");
  expect(coverFields("#112233", "bag-suitcase")).toEqual({
    color: "#112233",
    icon: "bag-suitcase",
  });
});
