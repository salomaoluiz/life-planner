import { View } from "react-native";

import { Card, Text, TimeRow } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { PreviewRow } from "@screens/Notifications/Settings/models/routinePreview";
import { notificationSettingsTestIds } from "@screens/Notifications/testIds";

import useStyles from "./styles";

interface RoutinePreviewProps {
  isLoading: boolean;
  rows: PreviewRow[];
}

// Spec 180 FR 21 (artboard "Configurações com Rotinas"): "You would receive today", read only, follows the switches.
function RoutinePreview({ isLoading, rows }: RoutinePreviewProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Card padding="lg" testID={notificationSettingsTestIds.preview}>
      <View style={styles.root}>
        <Text.Body
          size={17}
          value={t("notifications.settings.todayPreview")}
          weight="800"
        />
        {isLoading ? (
          <Skeleton.ListItem />
        ) : (
          rows.map((row, index) => (
            <TimeRow
              key={`${row.time}-${row.kind}-${index}`}
              sub={t(`notifications.settings.previewKind.${row.kind}`)}
              testID={notificationSettingsTestIds.previewRow(index)}
              time={row.time}
              title={row.title}
              variant="preview"
            />
          ))
        )}
        {!isLoading && rows.length === 0 ? (
          <Text.Caption
            size={13}
            testID={notificationSettingsTestIds.previewEmpty}
            value={t("notifications.settings.todayPreviewEmpty")}
            weight="600"
          />
        ) : null}
      </View>
    </Card>
  );
}

export default RoutinePreview;
