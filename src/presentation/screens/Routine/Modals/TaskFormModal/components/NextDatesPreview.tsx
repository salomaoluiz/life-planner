import { PreviewPanel } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface NextDatesPreviewProps {
  compact: boolean;
  hint: string;
  value: string;
}

const ids = routineTestIds.taskForm;

// Spec 185 FR 15 (artboards "Web · Tarefa", "Celular · Tarefa"): "NEXT DATES": three dates of a calendar task, or the open date
// ("Overdue since ...") of one that counts from the last time done, with what happens after it is done.
function NextDatesPreview(props: NextDatesPreviewProps) {
  const { t } = useTranslation();

  if (props.compact) {
    return (
      <PreviewPanel
        strong
        testID={ids.preview}
        value={props.value}
        variant="compact"
      />
    );
  }

  return (
    <PreviewPanel
      hint={props.hint}
      hintTestID={ids.previewHint}
      label={t("routines.task.preview.label")}
      testID={ids.preview}
      value={props.value}
    />
  );
}

export default NextDatesPreview;
