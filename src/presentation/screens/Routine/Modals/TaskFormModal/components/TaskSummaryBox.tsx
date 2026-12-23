import { Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface TaskSummaryBoxProps {
  detail: string;
  summary: string;
}

// Spec 173 FR 25: "Summary", the frequency and time line, and "Next: ..." / "Week of Mon-Sun" / "Disappears after that
// day".
function TaskSummaryBox({ detail, summary }: TaskSummaryBoxProps) {
  const { t } = useTranslation();

  return (
    <Card padding="md">
      <Text.Caption tone="secondary" value={t("routines.task.summary")} />
      <Text.BodyStrong testID={routineTestIds.task.summary} value={summary} />
      <Text.Caption testID={routineTestIds.task.next} value={detail} />
    </Card>
  );
}

export default TaskSummaryBox;
