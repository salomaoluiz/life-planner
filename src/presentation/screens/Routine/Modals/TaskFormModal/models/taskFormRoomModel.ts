import { RoutineRoom } from "@domain/entities/routine/RoutineRoomEntities";

export interface RoomChoice {
  // `null` = "No room".
  id: null | string;
  label: string;
  // The hex of the room; `null` = the neutral dot.
  swatch: null | string;
}

// The room the form shows: a room that was deleted (in the Rooms modal opened over the form) falls back to "No room".
export function effectiveRoomId(
  roomId: null | string,
  rooms: RoutineRoom[] | undefined,
): null | string {
  if (roomId === null || rooms === undefined) {
    return roomId;
  }

  return rooms.some((room) => room.id === roomId) ? roomId : null;
}

// Spec 185 FR 5: the choices of the room field: the rooms of the routine's owner by position, "No room" last.
export function roomChoices(
  rooms: RoutineRoom[],
  noneLabel: string,
): RoomChoice[] {
  return [
    ...[...rooms]
      .sort((a, b) => a.position - b.position)
      .map((room) => ({
        id: room.id,
        label: room.name,
        swatch: room.color,
      })),
    { id: null, label: noneLabel, swatch: null },
  ];
}
