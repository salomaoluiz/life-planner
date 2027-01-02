import { useRef } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import {
  RoutineCommentThread,
  RoutineOccurrenceComment,
} from "@domain/entities/routine/RoutineCommentEntities";
import {
  RoutineDay,
  RoutineOverdue,
  RoutineTaskHistory,
  RoutineWeek,
} from "@domain/entities/routine/RoutineEntities";
import {
  addComments,
  clearUnread,
  commentsOnDay,
  commentsOnHistory,
  commentsOnOverdue,
  commentsOnWeek,
  CommentTarget,
  CountChange,
} from "@domain/services/routine/routineCommentCounts";
import { updateCachedFetcherData } from "@infrastructure/fetcher";

export type CommentMutationsVM = ReturnType<typeof useCommentMutations>;

// `error` is the refusal of the API (a 422 the person can read); any other failure keeps the comment as "not sent".
export type SendResult = { error?: unknown; ok: boolean };

// Spec 190 FR 12, 15: the badge of the occurrence in every cached read (day, week, overdue, history) moves with the
// conversation without refetching them.
export function patchCommentCounts(
  target: CommentTarget,
  change: CountChange,
): void {
  updateCachedFetcherData<RoutineDay>(routineKeys.days(), (day) =>
    commentsOnDay(day, target, change),
  );
  updateCachedFetcherData<RoutineWeek>(routineKeys.weeks(), (week) =>
    commentsOnWeek(week, target, change),
  );
  updateCachedFetcherData<RoutineOverdue>(routineKeys.overdues(), (overdue) =>
    commentsOnOverdue(overdue, target, change),
  );
  updateCachedFetcherData<RoutineTaskHistory>(
    routineKeys.taskHistories(target.taskId),
    (history) => commentsOnHistory(history, target, change),
  );
}

function patchThread(
  target: CommentTarget,
  update: (thread: RoutineCommentThread) => RoutineCommentThread,
) {
  updateCachedFetcherData<RoutineCommentThread>(
    routineKeys.comments(target.taskId, target.dueDate),
    update,
  );
}

// Spec 190 FR 5-8, 15: the writes of one conversation. A new comment shows greyed at once (`sending`) and becomes the
// server's on success; a failure keeps it as `notSent` (retry or discard). Edits and deletes patch the thread and the
// counts of every cached read.
function useCommentMutations(taskId: string, dueDate: string) {
  const target = { dueDate, taskId };
  const sequence = useRef(0);
  // The newest `createdAt` already sent as read: it never moves back.
  const lastRead = useRef("");

  function replaceLocal(
    localId: string,
    next: null | RoutineOccurrenceComment,
  ) {
    patchThread(target, (thread) => ({
      ...thread,
      items: thread.items.flatMap((item) => {
        if (item.id !== localId) {
          return [item];
        }

        return next ? [next] : [];
      }),
    }));
  }

  async function send(
    body: string,
    localId: string,
    me: { id: string; name: string },
  ): Promise<SendResult> {
    try {
      const created = await useCases.createOccurrenceCommentUseCase.execute({
        body,
        dueDate,
        taskId,
      });

      replaceLocal(localId, { ...created, unread: false });
      patchCommentCounts(target, addComments(1));

      return { ok: true };
    } catch (error) {
      // A refusal is not a network failure: the draft goes back to the composer with the message.
      if (error instanceof RoutineRefused) {
        replaceLocal(localId, null);

        return { error, ok: false };
      }

      replaceLocal(localId, {
        author: me,
        body,
        canEdit: true,
        createdAt: new Date().toISOString(),
        id: localId,
        local: "notSent",
        mentions: [],
        unread: false,
      });

      return { error, ok: false };
    }
  }

  async function create(
    body: string,
    me: { id: string; name: string },
  ): Promise<SendResult> {
    sequence.current += 1;
    const localId = `local-${sequence.current}`;

    patchThread(target, (thread) => ({
      ...thread,
      items: [
        ...thread.items,
        {
          author: me,
          body,
          canEdit: false,
          createdAt: new Date().toISOString(),
          id: localId,
          local: "sending",
          mentions: [],
          unread: false,
        },
      ],
    }));

    return send(body, localId, me);
  }

  // "Não enviado. Tentar de novo": sends the same text again.
  async function retry(
    localId: string,
    me: { id: string; name: string },
  ): Promise<SendResult> {
    let body = "";

    patchThread(target, (thread) => ({
      ...thread,
      items: thread.items.map((item) => {
        if (item.id !== localId) {
          return item;
        }
        body = item.body;

        return { ...item, local: "sending" as const };
      }),
    }));

    return body === "" ? { ok: false } : send(body, localId, me);
  }

  function discard(localId: string) {
    replaceLocal(localId, null);
  }

  async function edit(id: string, body: string) {
    const updated = await useCases.updateOccurrenceCommentUseCase.execute({
      body,
      id,
    });

    patchThread(target, (thread) => ({
      ...thread,
      items: thread.items.map((item) =>
        item.id === id ? { ...updated, unread: item.unread } : item,
      ),
    }));
  }

  async function remove(id: string) {
    await useCases.deleteOccurrenceCommentUseCase.execute(id);
    patchThread(target, (thread) => ({
      ...thread,
      items: thread.items.filter((item) => item.id !== id),
    }));
    patchCommentCounts(target, addComments(-1));
  }

  // Opening the conversation: the newest loaded comment is the read mark (never older than one already sent).
  async function markRead(items: RoutineOccurrenceComment[]) {
    const newest = items
      .filter((item) => item.local === undefined)
      .map((item) => item.createdAt)
      .sort()
      .reverse()[0];

    patchCommentCounts(target, clearUnread);

    if (!newest || newest <= lastRead.current) {
      return;
    }

    lastRead.current = newest;
    await useCases.markOccurrenceCommentsReadUseCase.execute({
      dueDate,
      lastReadAt: newest,
      taskId,
    });
  }

  return { create, discard, edit, markRead, remove, retry };
}

export default useCommentMutations;
