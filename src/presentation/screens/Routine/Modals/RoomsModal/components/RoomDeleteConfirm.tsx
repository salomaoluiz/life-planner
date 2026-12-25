import { DangerPanel } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RoomDeleteConfirmProps {
  body: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
}

// Spec 185 FR 4: `Delete "Laundry"? 3 tasks lose their room...`, inline under the form (ids `deleteConfirm`, `-confirm`, `-cancel`).
function RoomDeleteConfirm(props: RoomDeleteConfirmProps) {
  const { t } = useTranslation();

  return (
    <DangerPanel
      body={props.body}
      cancelLabel={t("routines.rooms.deleteConfirmCancel")}
      confirmLabel={t("routines.rooms.deleteConfirmDelete")}
      loading={props.loading}
      onCancel={props.onCancel}
      onConfirm={props.onConfirm}
      testID={routineTestIds.rooms.deleteConfirm}
      title={props.title}
    />
  );
}

export default RoomDeleteConfirm;
