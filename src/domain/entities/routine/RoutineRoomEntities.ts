import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 185: the rooms of an owner (a person or a family). Limits mirror the API `ROUTINE_ROOM_LIMITS`.
export const ROUTINE_ROOM_NAME_MAX = 40;
export const ROUTINE_ROOM_LIMIT = 50;

export interface CreateRoutineRoomInput {
  color: string;
  icon: string;
  locale?: string;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export interface ReorderRoutineRoomsInput {
  ids: string[];
  locale?: string;
  ownerId: string;
  ownerType: OwnerType;
}

// `GET /routines/rooms`: the rooms of one owner by `position`; `readOnly` when the viewer cannot write (archived family).
export interface RoutineRoom {
  color: string;
  icon: string;
  id: string;
  name: string;
  owner: { id: string; type: OwnerType };
  position: number;
  // Active tasks of active routines.
  taskCount: number;
}

// A room inside a read (day, week, overdue, home, maintenance): only the rooms in use by the returned items.
export interface RoutineRoomRef {
  color: string;
  icon: string;
  id: string;
  name: string;
  position: number;
}

export interface RoutineRooms {
  items: RoutineRoom[];
  readOnly: boolean;
}

export interface UpdateRoutineRoomInput {
  color?: string;
  icon?: string;
  name?: string;
}
