import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  defaultRoomForm,
  fromRoom,
  isRoomLimitReached,
  isRoomNameValid,
  moveRoomId,
  roomColorOptions,
} from "./roomForm";

it("SHOULD accept a name of 1 to 40 characters once trimmed", () => {
  expect(isRoomNameValid("Kitchen")).toBe(true);
  expect(isRoomNameValid("  ")).toBe(false);
  expect(isRoomNameValid("")).toBe(false);
  expect(isRoomNameValid("a".repeat(40))).toBe(true);
  expect(isRoomNameValid("a".repeat(41))).toBe(false);
  expect(isRoomNameValid(` ${"a".repeat(40)} `)).toBe(true);
});

it("SHOULD stop at 50 rooms", () => {
  expect(isRoomLimitReached(49)).toBe(false);
  expect(isRoomLimitReached(50)).toBe(true);
});

it("SHOULD start a new room with a seed color AND the generic icon, AND fill the form from a room", () => {
  expect(defaultRoomForm()).toEqual({
    icon: "home",
    name: "",
    swatch: "#6D28D9",
  });
  expect(
    fromRoom({
      color: "#C2410C",
      icon: "silverware-fork-knife",
      id: "room-1",
      name: "Kitchen",
      owner: { id: "u-1", type: OwnerType.USER },
      position: 1,
      taskCount: 3,
    }),
  ).toEqual({
    icon: "silverware-fork-knife",
    name: "Kitchen",
    swatch: "#C2410C",
  });
});

it("SHOULD list the six seed colors first, then the palette without repeating one", () => {
  const options = roomColorOptions((key) => key);

  expect(options.slice(0, 6).map((option) => option.value)).toEqual([
    "#C2410C",
    "#0E7490",
    "#6D28D9",
    "#15803D",
    "#B42318",
    "#475467",
  ]);
  expect(options[0].label).toBe("routines.rooms.colorName.terracotta");
  expect(new Set(options.map((option) => option.value)).size).toBe(
    options.length,
  );
  expect(options.length).toBeGreaterThan(6);
});

it("SHOULD move an id one place AND stay put at the ends or WHEN unknown", () => {
  expect(moveRoomId(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
  expect(moveRoomId(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
  expect(moveRoomId(["a", "b"], "a", -1)).toEqual(["a", "b"]);
  expect(moveRoomId(["a", "b"], "b", 1)).toEqual(["a", "b"]);
  expect(moveRoomId(["a", "b"], "z", 1)).toEqual(["a", "b"]);
});
