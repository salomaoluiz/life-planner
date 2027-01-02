import { CommentBadge } from "@components";
import { OccurrenceComments } from "@domain/entities/routine/RoutineCommentEntities";
import { useTranslation } from "@presentation/i18n";

export interface OccurrenceCommentBadgeProps {
  comments?: OccurrenceComments;
  onPress: () => void;
  size?: "chip" | "row";
  testID: string;
}

// Spec 190 FR 12-13: the comment badge of an occurrence (Today, Overdue, Week): hidden without comments, filled when
// someone else wrote after the last time the viewer opened the conversation; the unread state is also in the spoken label.
function OccurrenceCommentBadge(props: OccurrenceCommentBadgeProps) {
  const { t } = useTranslation();

  if (!props.comments) {
    return null;
  }

  return (
    <CommentBadge
      accessibilityLabel={t("routines.comments.badgeA11y", {
        count: props.comments.count,
        unread: props.comments.unread ? t("routines.comments.unreadA11y") : "",
      })}
      count={props.comments.count}
      onPress={props.onPress}
      size={props.size}
      testID={props.testID}
      unread={props.comments.unread}
    />
  );
}

export default OccurrenceCommentBadge;
