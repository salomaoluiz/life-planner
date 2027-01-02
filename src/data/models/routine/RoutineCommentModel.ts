import {
  OccurrenceComments,
  RoutineCommentOccurrence,
  RoutineCommentPerson,
  RoutineCommentThread,
  RoutineOccurrenceComment,
} from "@domain/entities/routine/RoutineCommentEntities";

type Json = Record<string, unknown>;

const STATES: RoutineCommentOccurrence["state"][] = [
  "DONE",
  "MISSED",
  "OVERDUE",
  "PENDING",
  "SKIPPED",
];

// Spec 190 section 7: the thread of an occurrence. Tolerant: no author is a former member, an unknown state is pending.
class RoutineCommentModel {
  // `comments: { count, unread }` of an occurrence or a history day; absent when there are none.
  static toCounts(data: unknown): OccurrenceComments | undefined {
    const value = data as Json | null | undefined;

    if (!value || typeof value.count !== "number" || value.count <= 0) {
      return undefined;
    }

    return { count: value.count, unread: value.unread === true };
  }

  static toItem(data: Json): RoutineOccurrenceComment {
    const author = RoutineCommentModel.toPerson(data.author);

    return {
      ...(author ? { author } : {}),
      body: String(data.body ?? ""),
      canEdit: data.canEdit === true,
      createdAt: String(data.createdAt ?? ""),
      ...(typeof data.editedAt === "string" ? { editedAt: data.editedAt } : {}),
      id: String(data.id ?? ""),
      mentions: Array.isArray(data.mentions) ? data.mentions.map(String) : [],
      unread: data.unread === true,
    };
  }

  static toOccurrence(data: unknown): RoutineCommentOccurrence {
    const value = (data ?? {}) as Json;
    const doneBy = RoutineCommentModel.toPerson(value.doneBy);
    const note = value.markNote as Json | null | undefined;
    const noteBy = RoutineCommentModel.toPerson(note?.by);

    return {
      ...(doneBy ? { doneBy } : {}),
      dueDate: String(value.dueDate ?? ""),
      ...(typeof value.markedAt === "string"
        ? { markedAt: value.markedAt }
        : {}),
      ...(note && typeof note.text === "string"
        ? {
            markNote: {
              at: String(note.at ?? ""),
              ...(noteBy ? { by: noteBy } : {}),
              text: note.text,
            },
          }
        : {}),
      ownerType: value.ownerType === "FAMILY" ? "FAMILY" : "USER",
      ...(typeof value.ownerUserId === "string"
        ? { ownerUserId: value.ownerUserId }
        : {}),
      readOnly: value.readOnly === true,
      routineName: String(value.routineName ?? ""),
      state: STATES.includes(value.state as RoutineCommentOccurrence["state"])
        ? (value.state as RoutineCommentOccurrence["state"])
        : "PENDING",
      taskId: String(value.taskId ?? ""),
      taskName: String(value.taskName ?? ""),
      ...(typeof value.time === "string" ? { time: value.time } : {}),
    };
  }

  static toPerson(data: unknown): RoutineCommentPerson | undefined {
    const value = data as Json | null | undefined;

    if (!value || typeof value.id !== "string") {
      return undefined;
    }

    return { id: value.id, name: String(value.name ?? "") };
  }

  static toThread(data: Json): RoutineCommentThread {
    const names = (data.names ?? {}) as Record<string, unknown>;

    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        RoutineCommentModel.toItem(item),
      ),
      members: ((data.members as Json[]) ?? [])
        .map((member) => RoutineCommentModel.toPerson(member))
        .filter((member) => member !== undefined),
      names: Object.fromEntries(
        Object.entries(names).map(([id, name]) => [
          id,
          typeof name === "string" ? name : null,
        ]),
      ),
      occurrence: RoutineCommentModel.toOccurrence(data.occurrence),
    };
  }
}

export default RoutineCommentModel;
