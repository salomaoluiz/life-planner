import { TripTravelerKind } from "@domain/entities/travel/TripEntities";

import {
  foldName,
  isNewGuest,
  moveItem,
  normalizeName,
  toIsoDay,
  toTravelers,
} from "./tripForm";

it("SHOULD fold names ignoring case and accents, AND collapse spaces", () => {
  expect(foldName(" JOÃO ")).toBe("joao");
  expect(normalizeName("  Ana   Maria ")).toBe("Ana Maria");
});

it("SHOULD format a picker date as a local ISO day", () => {
  expect(toIsoDay(new Date(2027, 3, 2, 12))).toBe("2027-04-02");
});

it("SHOULD move an item by one place AND keep the list at the edges", () => {
  expect(moveItem(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
  expect(moveItem(["a", "b", "c"], 1, 1)).toEqual(["a", "c", "b"]);
  const same = ["a", "b"];

  expect(moveItem(same, 0, -1)).toBe(same);
  expect(moveItem(same, 1, 1)).toBe(same);
});

it("SHOULD send members by user and guests by name", () => {
  expect(toTravelers(["u-1"], ["Ana"])).toEqual([
    { kind: TripTravelerKind.MEMBER, userId: "u-1" },
    { kind: TripTravelerKind.GUEST, name: "Ana" },
  ]);
});

it("SHOULD accept a guest name only once (any case or accent) AND never a blank one", () => {
  expect(isNewGuest("Maria", ["João"])).toBe(true);
  expect(isNewGuest("joao", ["João"])).toBe(false);
  expect(isNewGuest("  ", [])).toBe(false);
});
