import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useMarkComment from "@screens/Routine/hooks/useMarkComment";
import useOccurrenceParam from "@screens/Routine/hooks/useOccurrenceParam";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";

export type MarkByVM = ReturnType<typeof useMarkByViewModel>;

export default useMarkByViewModel;

// Spec 174 FR 16: "Mark by…": who did it, among the accepted members of the family (not only the assignees). The
// write is a done mark with that person as `doneBy` and the user as `markedBy`.
function useMarkByViewModel() {
  const { t } = useTranslation();
  const { closeModal } = useModalNavigation();
  const { isLoading, occurrence, ref } = useOccurrenceParam();
  const family = ref?.owner.type === OwnerType.FAMILY ? ref.owner : undefined;
  const { members } = useRoutineMembers(OwnerType.FAMILY, family?.id);
  // Spec 190 FR 10: "Comment (optional)" becomes the first comment, written with the mark.
  const comment = useMarkComment(family?.id);
  const [chosen, setChosen] = useState<string>();
  const me = members.find((member) => member.isSelf);
  const selected = chosen ?? me?.userId ?? "";

  const mark = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (params: {
      comment?: string;
      doneById: string;
      dueDate: string;
      taskId: string;
    }) =>
      useCases.setRoutineMarkUseCase.execute({
        dueDate: params.dueDate,
        input: {
          ...(params.comment ? { comment: { body: params.comment } } : {}),
          doneById: params.doneById,
          status: "DONE",
        },
        taskId: params.taskId,
      }),
  });

  useEffect(() => {
    if (mark.status === "success") {
      void invalidateRoutines({ stock: true });
      closeModal();
    }
  }, [mark.status]);

  const person = members.find((member) => member.userId === selected);

  const errorCode = mark.error ? routineErrorCode(mark.error) : undefined;
  const commentRefused =
    errorCode === "COMMENT_INVALID" ||
    errorCode === "COMMENT_LIMIT" ||
    errorCode === "MENTION_NOT_ALLOWED";

  return {
    commentError:
      commentRefused && mark.error ? routineErrorKey(mark.error) : undefined,
    commentField: comment.field,
    errorKey:
      mark.error && !commentRefused ? routineErrorKey(mark.error) : undefined,
    hint:
      person && !person.isSelf
        ? t("routines.markBy.hint", { name: person.name })
        : "",
    isLoading,
    isSaving: mark.isFetching,
    members: members.map((member) => ({
      isSelf: member.isSelf,
      name: member.isSelf ? t("routines.today.you") : member.name,
      photoUrl: member.photoUrl,
      userId: member.userId,
    })),
    onCancel: closeModal,
    onSelect: setChosen,
    onSubmit: () => {
      if (occurrence && selected && !comment.invalid) {
        mark.mutate({
          comment: comment.body,
          doneById: selected,
          dueDate: occurrence.dueDate,
          taskId: occurrence.taskId,
        });
      }
    },
    selected,
    subtitle: occurrence
      ? t("routines.markBy.subtitle", {
          date: formatShortDay(occurrence.dueDate, t),
          task: occurrence.task.name,
        })
      : "",
  };
}
