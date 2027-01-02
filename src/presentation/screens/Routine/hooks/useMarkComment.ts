import { useState } from "react";

import { COMMENT_MAX_LENGTH } from "@domain/entities/routine/RoutineCommentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { validateComment } from "@domain/services/routine/routineCommentText";
import { useTranslation } from "@presentation/i18n";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";

// Spec 190 FR 10: the optional "Comment" field of the Skip and "Mark by..." modals. The text becomes the first comment of
// the occurrence, written with the mark; a family routine lets it mention the accepted members, a personal one is plain.
function useMarkComment(familyId: string | undefined) {
  const { t } = useTranslation();
  const { members } = useRoutineMembers(OwnerType.FAMILY, familyId);
  const [comment, setComment] = useState("");
  const formerLabel = t("routines.comments.formerMember");
  const people = members.map((member) => ({
    id: member.userId,
    name: member.name,
  }));
  const names = Object.fromEntries(
    people.map((person) => [person.id, person.name]),
  );
  const body = comment.trim();

  return {
    // What the write carries: nothing for an empty field.
    body: body === "" ? undefined : body,
    field: {
      counterLabel: (count: number) =>
        t("routines.comments.counter", { n: count }),
      formerLabel,
      helper: t("routines.comments.firstHint"),
      label: t("routines.comments.optional"),
      maxLength: COMMENT_MAX_LENGTH,
      meId: members.find((member) => member.isSelf)?.userId ?? "",
      members: familyId ? people : undefined,
      mentionLabel: t("routines.comments.mention"),
      minLines: 2,
      names,
      onChange: setComment,
      placeholder: t(
        familyId
          ? "routines.comments.placeholder"
          : "routines.comments.placeholderPersonal",
      ),
      value: comment,
    },
    // More than 10 lines (the length is clipped by the field): the modal does not send it.
    invalid: body !== "" && validateComment(body, names, formerLabel) !== null,
  };
}

export default useMarkComment;
