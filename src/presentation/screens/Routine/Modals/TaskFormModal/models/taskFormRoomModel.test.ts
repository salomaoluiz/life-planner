import { RoutineRoom } from "@domain/entities/routine/RoutineRoomEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { effectiveRoomId, roomChoices } from "./taskFormRoomModel";

function room(id: string, position: number): RoutineRoom {
  return {
    color: "#6D28D9",
    icon: "sofa",
    id,
    name: `Room ${id}`,
    owner: { id: "owner-1", type: OwnerType.USER },
    position,
    taskCount: 0,
  };
}

it("SHOULD list the rooms by position AND 'No room' last", () => {
  const choices = roomChoices([room("b", 2), room("a", 1)], "No room");

  expect(choices.map((choice) => choice.id)).toEqual(["a", "b", null]);
  expect(choices[2]).toEqual({ id: null, label: "No room", swatch: null });
});

it("SHOULD keep a room that exists AND fall back to no room WHEN it was deleted", () => {
  const rooms = [room("a", 1)];

  expect(effectiveRoomId("a", rooms)).toBe("a");
  expect(effectiveRoomId("gone", rooms)).toBeNull();
  expect(effectiveRoomId(null, rooms)).toBeNull();
});

it("SHOULD keep the stored room while the rooms are loading", () => {
  expect(effectiveRoomId("a", undefined)).toBe("a");
});
