// Spec 190: the conversation of an occurrence (task + date).
export const COMMENT_MAX_LENGTH = 500;
export const COMMENT_MAX_LINES = 10;

export type CommentInvalidReason = "EMPTY" | "TOO_LONG" | "TOO_MANY_LINES";

export interface OccurrenceComments {
  count: number;
  unread: boolean;
}

export interface RoutineCommentOccurrence {
  doneBy?: RoutineCommentPerson;
  dueDate: string;
  markedAt?: string;
  markNote?: { at: string; by?: RoutineCommentPerson; text: string };
  ownerType: "FAMILY" | "USER";
  ownerUserId?: string;
  readOnly: boolean;
  routineName: string;
  state: "DONE" | "MISSED" | "OVERDUE" | "PENDING" | "SKIPPED";
  taskId: string;
  taskName: string;
  time?: string;
}

export interface RoutineCommentPerson {
  id: string;
  name: string;
}

export interface RoutineCommentThread {
  items: RoutineOccurrenceComment[];
  // Accepted members for the picker; empty on a personal routine.
  members: RoutineCommentPerson[];
  // The `@{id}` tokens whose user is not a current member: the name, or null = a former member.
  names: Record<string, null | string>;
  occurrence: RoutineCommentOccurrence;
}

// Spec 190: `author` absent = a former member; `sending` / `notSent` are local states of an optimistic comment.
export interface RoutineOccurrenceComment {
  author?: RoutineCommentPerson;
  body: string;
  canEdit: boolean;
  createdAt: string;
  editedAt?: string;
  id: string;
  local?: "notSent" | "sending";
  mentions: string[];
  unread: boolean;
}
