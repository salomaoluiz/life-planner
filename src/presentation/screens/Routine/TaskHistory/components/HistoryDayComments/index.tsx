import { View } from "react-native";

import { Button, Text } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useOccurrenceComments from "@screens/Routine/hooks/useOccurrenceComments";
import { toCommentRows } from "@screens/Routine/Modals/CommentsModal/models/CommentsUIModel";
import routineTestIds from "@screens/Routine/testIds";

export interface HistoryDayCommentsProps {
  count: number;
  date: string;
  meId: string;
  onOpen: (date: string) => void;
  taskId: string;
}

const ids = routineTestIds.history;
const SHOWN = 3;

// Spec 190 FR 13, 16 (artboard "Histórico da tarefa · detalhe do dia"): the comments of the selected day: up to 3 (author,
// time, text), "See all (N)" past that, and the "Open comments" button (also to write the first one).
function HistoryDayComments(props: HistoryDayCommentsProps) {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const query = useOccurrenceComments({
    dueDate: props.date,
    enabled: props.count > 0,
    taskId: props.taskId,
  });
  const rows = query.data
    ? toCommentRows({
        formerLabel: t("routines.comments.formerMember"),
        languageTag,
        meId: props.meId,
        newIds: new Set(),
        now: new Date(),
        thread: query.data,
        youLabel: t("routines.comments.you"),
      }).slice(0, SHOWN)
    : [];

  return (
    <View style={{ gap: 8 }}>
      {rows.map((row) => (
        <Text.Caption
          key={row.id}
          size={13}
          testID={ids.dayComment(row.id)}
          tone="primary"
          weight="600"
        >
          <Text.Caption size={13} value={row.authorName} weight="800" />
          {` · ${row.when} — ${row.parts.map((part) => part.text).join("")}`}
        </Text.Caption>
      ))}
      {props.count > SHOWN ? (
        <Button.Ghost
          inline
          label={t("routines.comments.seeAll", { n: props.count })}
          onPress={() => props.onOpen(props.date)}
          testID={ids.dayCommentsAll}
        />
      ) : null}
      <Button.Outline
        label={t("routines.comments.open")}
        onPress={() => props.onOpen(props.date)}
        size="pick"
        strong
        testID={ids.dayCommentsOpen}
      />
    </View>
  );
}

export default HistoryDayComments;
