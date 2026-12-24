import { NOTIFICATION_TYPES } from "@domain/entities/notification/NotificationEntity";
import {
  RoutineNotices,
  RoutineNoticeSkipped,
  RoutineNoticesToday,
  RoutineNoticeTodayKind,
  RoutineNoticeType,
  RoutineNoticeUpcoming,
  RoutineNoticeWhose,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

const WHOSE: RoutineNoticeWhose[] = [
  "ANY_MEMBER",
  "MINE",
  "PERSONAL",
  "SEVERAL",
];
const SKIPPED: RoutineNoticeSkipped[] = ["QUIET_HOURS", "SWAPPED_AWAY"];
const TODAY_KINDS: RoutineNoticeTodayKind[] = ["LATE", "REMINDER", "SUMMARY"];

// Spec 180 section 7: the notices payload of one routine and the today preview. Tolerant: a missing list is empty, an
// unknown `whose` falls back to ANY_MEMBER, an unknown `skipped` to null.
class RoutineNoticesModel {
  static toNotices(data: Json): RoutineNotices {
    const routine = (data.routine ?? {}) as Json;
    const quiet = data.quiet as Json | null | undefined;

    return {
      muted: data.muted === true,
      quiet:
        quiet && typeof quiet === "object"
          ? { end: String(quiet.end ?? ""), start: String(quiet.start ?? "") }
          : null,
      routine: {
        id: String(routine.id ?? ""),
        name: String(routine.name ?? ""),
        ownerName: String(routine.ownerName ?? ""),
        ownerType: (routine.ownerType === "FAMILY"
          ? "FAMILY"
          : "USER") as OwnerType,
      },
      timeZone: String(data.timeZone ?? ""),
      types: list(data.types)
        .map((item): null | RoutineNoticeType =>
          NOTIFICATION_TYPES.includes(item.type as RoutineNoticeType["type"])
            ? {
                enabled: item.enabled !== false,
                type: item.type as RoutineNoticeType["type"],
              }
            : null,
        )
        .filter((item): item is RoutineNoticeType => item !== null),
      upcoming: list(data.upcoming).map((item) =>
        RoutineNoticesModel.toUpcoming(item),
      ),
    };
  }

  static toToday(data: Json): RoutineNoticesToday {
    return {
      items: list(data.items).map((item) => ({
        count: typeof item.count === "number" ? item.count : 1,
        kind: TODAY_KINDS.includes(item.kind as RoutineNoticeTodayKind)
          ? (item.kind as RoutineNoticeTodayKind)
          : "REMINDER",
        time: String(item.time ?? ""),
        title: String(item.title ?? ""),
        type: NOTIFICATION_TYPES.includes(
          item.type as RoutineNoticeType["type"],
        )
          ? (item.type as RoutineNoticeType["type"])
          : "ROUTINE_REMINDER",
      })),
    };
  }

  static toUpcoming(data: Json): RoutineNoticeUpcoming {
    const takenBy = data.takenBy as Json | null | undefined;

    return {
      dueDate: String(data.dueDate ?? ""),
      skipped: SKIPPED.includes(data.skipped as RoutineNoticeSkipped)
        ? (data.skipped as RoutineNoticeSkipped)
        : null,
      takenBy:
        takenBy && typeof takenBy === "object"
          ? { id: String(takenBy.id ?? ""), name: String(takenBy.name ?? "") }
          : null,
      taskId: String(data.taskId ?? ""),
      taskName: String(data.taskName ?? ""),
      time: String(data.time ?? ""),
      whose: WHOSE.includes(data.whose as RoutineNoticeWhose)
        ? (data.whose as RoutineNoticeWhose)
        : "ANY_MEMBER",
    };
  }
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

export default RoutineNoticesModel;
