import { router, useLocalSearchParams, usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { useUser } from "@application/providers/user";
import { RoutineRefused } from "@domain/entities/errors";
import { COMMENT_MAX_LENGTH } from "@domain/entities/routine/RoutineCommentEntities";
import {
  parseMentions,
  pushNames,
  validateComment,
} from "@domain/services/routine/routineCommentText";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCommentMutations from "@screens/Routine/hooks/useCommentMutations";
import useIsOnline from "@screens/Routine/hooks/useIsOnline";
import useOccurrenceComments from "@screens/Routine/hooks/useOccurrenceComments";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import {
  nameMap,
  ownerLine,
  stateLabel,
  toCommentRows,
} from "../models/CommentsUIModel";

export type CommentsVM = ReturnType<typeof useCommentsViewModel>;

export default useCommentsViewModel;

// Spec 190 FR 5-9, 15-16: the conversation of one occurrence. Opening it marks it read once (the newest loaded comment);
// "new" chips stay on the comments that were unread when it opened, until the next open.
function useCommentsViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const pathname = usePathname();
  const params = useLocalSearchParams<{ dueDate?: string; taskId?: string }>();
  const taskId = params.taskId ?? "";
  const dueDate = params.dueDate ?? "";
  const profile = useUser().data?.profile;
  const me = { id: profile?.id ?? "", name: profile?.name ?? "" };
  const query = useOccurrenceComments({ dueDate, taskId });
  const mutations = useCommentMutations(taskId, dueDate);
  const online = useIsOnline();
  const [draft, setDraft] = useState("");
  const [errorKey, setErrorKey] = useState<TranslationKeys>();
  const [newIds, setNewIds] = useState<ReadonlySet<string>>(new Set());
  const [editingId, setEditingId] = useState<string>();
  const [editDraft, setEditDraft] = useState("");
  const [confirmId, setConfirmId] = useState<string>();
  const [sending, setSending] = useState(false);
  const opened = useRef(false);
  const thread = query.data;
  const now = new Date();

  // Once per open, on the first fresh read: the unread ones become "new" chips and the newest one is the read mark.
  useEffect(() => {
    if (!thread || query.isFetching || opened.current) {
      return;
    }

    opened.current = true;
    setNewIds(
      new Set(
        thread.items.filter((item) => item.unread).map((item) => item.id),
      ),
    );
    void mutations.markRead(thread.items).catch(() => undefined);
  }, [thread, query.isFetching]);

  const names = thread ? nameMap(thread) : {};
  const formerLabel = t("routines.comments.formerMember");
  const members = thread?.members ?? [];
  const isFamily = thread?.occurrence.ownerType === "FAMILY";
  const readOnly = thread?.occurrence.readOnly ?? false;
  const reason = validateComment(draft, names, formerLabel);
  const push = isFamily
    ? pushNames({
        meId: me.id,
        members,
        mentions: parseMentions(draft),
        ownerUserId: thread?.occurrence.ownerUserId,
      })
    : [];
  const rows = thread
    ? toCommentRows({
        formerLabel,
        languageTag,
        meId: me.id,
        newIds,
        now,
        thread,
        youLabel: t("routines.comments.you"),
      })
    : [];

  function failure(result: { error?: unknown; ok: boolean }, body: string) {
    if (result.ok) {
      return;
    }

    // A refusal (limit, archived...) gives the draft back with its message; a network failure stays as "not sent".
    if (result.error instanceof RoutineRefused) {
      setDraft(body);
      setErrorKey(routineErrorKey(result.error));
    }
  }

  async function send() {
    const body = draft.trim();

    if (body === "" || sending || !online || reason !== null) {
      return;
    }

    setDraft("");
    setErrorKey(undefined);
    setSending(true);

    try {
      failure(await mutations.create(body, me), body);
    } finally {
      setSending(false);
    }
  }

  async function saveEdit() {
    const body = editDraft.trim();

    if (!editingId || validateComment(body, names, formerLabel) !== null) {
      return;
    }

    try {
      await mutations.edit(editingId, body);
      setEditingId(undefined);
      setErrorKey(undefined);
    } catch (error) {
      setErrorKey(routineErrorKey(error));
    }
  }

  async function confirmDelete() {
    const id = confirmId;

    setConfirmId(undefined);

    if (!id) {
      return;
    }

    try {
      await mutations.remove(id);
    } catch (error) {
      setErrorKey(routineErrorKey(error));
    }
  }

  function openHistory() {
    const target = `/routines/tasks/${taskId}/history`;

    closeModal();

    if (!pathname.startsWith(target)) {
      router.push(target as never);
    }
  }

  const occurrence = thread?.occurrence;
  const subtitle = occurrence
    ? [
        occurrence.routineName,
        formatShortDay(occurrence.dueDate, t),
        ...(occurrence.time ? [occurrence.time] : []),
      ].join(" · ")
    : "";

  return {
    canSend:
      online && !sending && !readOnly && reason === null && draft.trim() !== "",
    composerError: errorKey,
    counterLabel: (count: number) =>
      t("routines.comments.counter", { n: count }),
    draft,
    edit: {
      cancel: () => setEditingId(undefined),
      draft: editDraft,
      editingId,
      save: () => void saveEdit(),
      setDraft: setEditDraft,
      start: (id: string) => {
        const item = thread?.items.find((candidate) => candidate.id === id);

        setEditDraft(item?.body ?? "");
        setEditingId(id);
      },
    },
    error: !!query.error && !thread,
    formerLabel,
    isFamily,
    isLoading: !thread && query.isFetching,
    markNote: occurrence?.markNote
      ? {
          by: occurrence.markNote.by?.name,
          text: occurrence.markNote.text,
          when: occurrence.markNote.at,
        }
      : undefined,
    maxLength: COMMENT_MAX_LENGTH,
    me,
    members: isFamily ? members : undefined,
    names,
    offline: !online,
    onClose: closeModal,
    onDiscardItem: (id: string) => mutations.discard(id),
    onHistory: openHistory,
    onRetry: () => void query.refetch(),
    onRetryItem: (id: string) => void mutations.retry(id, me),
    onSend: () => void send(),
    ownerLine: occurrence ? ownerLine(occurrence, members, t) : undefined,
    pushHint:
      push.length > 0
        ? t("routines.comments.pushTo", { names: push.join(", ") })
        : "",
    readOnly,
    remove: {
      ask: (id: string) => setConfirmId(id),
      cancel: () => setConfirmId(undefined),
      confirm: () => void confirmDelete(),
      confirmId,
    },
    rows,
    sending,
    setDraft: (value: string) => {
      setErrorKey(undefined);
      setDraft(value);
    },
    state: occurrence ? stateLabel(occurrence, { languageTag, now, t }) : "",
    stateTone: occurrence?.state ?? "PENDING",
    subtitle,
    taskName: occurrence?.taskName ?? "",
    thread,
    title: t("routines.comments.title", {
      task: occurrence?.taskName ?? "",
    }),
  };
}
