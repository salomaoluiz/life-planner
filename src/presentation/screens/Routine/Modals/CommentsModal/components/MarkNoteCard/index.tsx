import { NoteBox } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

interface Props {
  by?: string;
  text: string;
  when: string;
}

// Spec 190 FR 9 (artboards "NOTA DE QUEM MARCOU · só leitura"): the 185 note of the mark, read only and never counted.
function MarkNoteCard({ by, text, when }: Props) {
  const { t } = useTranslation();
  const signature = [by, when].filter(Boolean).join(" · ");

  return (
    <NoteBox
      testID={routineTestIds.comments.markNote}
      text={[`“${text}”`, signature].filter(Boolean).join("\n")}
      title={t("routines.comments.markNote")}
      variant="panel"
    />
  );
}

export default MarkNoteCard;
