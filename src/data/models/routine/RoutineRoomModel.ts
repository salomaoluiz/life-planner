import {
  RoutineRoom,
  RoutineRoomRef,
  RoutineRooms,
} from "@domain/entities/routine/RoutineRoomEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// Spec 185 section 7: the rooms of an owner and the rooms in use inside a read. An older API sends no `rooms`: [].
class RoutineRoomModel {
  static toList(data: Json): RoutineRooms {
    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineRoomModel.toRoom(item),
      ),
      readOnly: data.readOnly === true,
    };
  }

  static toRef(data: Json): RoutineRoomRef {
    return {
      color: String(data.color ?? ""),
      icon: String(data.icon ?? ""),
      id: String(data.id),
      name: String(data.name ?? ""),
      position: Number(data.position ?? 0),
    };
  }

  static toRefs(data: unknown): RoutineRoomRef[] {
    return Array.isArray(data)
      ? data.map((room) => RoutineRoomModel.toRef(room as Json))
      : [];
  }

  static toRoom(data: Json): RoutineRoom {
    const owner = (data.owner ?? {}) as Json;

    return {
      ...RoutineRoomModel.toRef(data),
      owner: {
        id: String(owner.id ?? ""),
        type: String(owner.type) as OwnerType,
      },
      taskCount: Number(data.taskCount ?? 0),
    };
  }
}

export default RoutineRoomModel;
