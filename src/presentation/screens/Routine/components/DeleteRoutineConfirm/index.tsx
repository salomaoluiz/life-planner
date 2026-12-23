import { View } from "react-native";

import { BottomSheet, Button, Callout, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface DeleteRoutineConfirmProps {
  // The tasks the routine holds (active and archived): the number the message gives.
  count: number;
  // `inline`: the red box of the wide detail; `dialog`: a confirm dialog (compact detail, archived list).
  layout: "dialog" | "inline";
  loading?: boolean;
  name: string;
  onArchive?: () => void;
  onCancel: () => void;
  onDelete: () => void;
  visible: boolean;
}

// Spec 173 FR 17: "<name> and its N tasks will be deleted. This can't be undone. To keep the history, archive it."
// with "Archive" and "Delete" (an archived routine has nothing left to archive: only Delete).
function DeleteRoutineConfirm(props: DeleteRoutineConfirmProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const ids = routineTestIds.detail;
  const title = t("routines.delete.title", { name: props.name });
  const message = t("routines.delete.message", {
    count: props.count,
    name: props.name,
  });
  const archive = props.onArchive ? (
    <Button.Secondary
      fullWidth={props.layout === "dialog"}
      label={t("routines.delete.archive")}
      onPress={props.onArchive}
      size={props.layout === "dialog" ? "lg" : "md"}
      testID={ids.deleteArchive}
    />
  ) : null;
  const remove = (
    <Button.Destructive
      fullWidth={props.layout === "dialog"}
      label={t("routines.delete.confirm")}
      loading={props.loading}
      onPress={props.onDelete}
      size={props.layout === "dialog" ? "lg" : "md"}
      testID={ids.deleteConfirm}
    />
  );

  if (!props.visible) {
    return null;
  }

  if (props.layout === "inline") {
    return (
      <Callout tone="expense">
        <Text.BodyStrong value={title} />
        <Text.Caption tone="secondary" value={message} />
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
        >
          {archive}
          {remove}
        </View>
      </Callout>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("routines.delete.cancel")}
      footer={remove}
      footerSecondary={archive ?? undefined}
      onClose={props.onCancel}
      presentation="inline"
      size="dialog"
      title={title}
      visible
    >
      <Text.Body value={message} />
    </BottomSheet>
  );
}

export default DeleteRoutineConfirm;
