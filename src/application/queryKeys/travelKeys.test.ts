import { travelKeys } from "./travelKeys";

it("SHOULD keep every key under the travel root", () => {
  expect(travelKeys.all()).toEqual(["travel"]);
  expect(travelKeys.trip("t")).toEqual(["travel", "trip", "t"]);
  expect(travelKeys.trips("PAST", "o", true)).toEqual([
    "travel",
    "trips",
    "PAST",
    "o",
    "true",
  ]);
  expect(travelKeys.guests("o", "ma")).toEqual(["travel", "guests", "o", "ma"]);
});
