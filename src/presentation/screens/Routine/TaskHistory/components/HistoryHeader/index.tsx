import { View } from "react-native";

import { Badge, Button, IconButton, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import useStyles from "@screens/Routine/TaskHistory/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface HistoryHeaderProps {
  compact?: boolean;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;
const BUTTON_RADIUS = 12;

// "Web · Histórico da tarefa": back, the routine tile, "<routine> · History", the task name, the summary line and "Edit
// task" (an "Archived on" tag instead when the task is archived). The phone drops the tile and the edit button.
function HistoryHeader({ compact, vm }: HistoryHeaderProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const model = vm.model;

  if (!model) {
    return null;
  }

  const routine = model.history.routine;
  const back = (
    <IconButton
      accessibilityLabel={t("routines.history.back")}
      cornerRadius={BUTTON_RADIUS}
      name="chevron-left"
      onPress={vm.onBack}
      size={18}
      testID={ids.back}
      variant={compact ? "surface" : "outlined"}
    />
  );
  const tag = model.archivedTag ? (
    <Badge
      icon="archive-outline"
      label={model.archivedTag}
      size="pill"
      testID={ids.archived}
      tone="warning"
    />
  ) : null;

  if (compact) {
    return (
      <View style={styles.headerCompact}>
        {back}
        <View style={styles.headerText}>
          <Text.Caption
            size={12}
            tone="secondary"
            value={model.kicker}
            weight="700"
          />
          <Text.Display
            accessibilityRole="header"
            numberOfLines={2}
            size={22}
            testID={ids.title}
            value={model.title}
            weight="800"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.headerWide}>
      {back}
      <IconTile
        color={routine.color}
        cornerRadius={BUTTON_RADIUS}
        diameter={44}
        glyphSize={22}
        name={routine.icon}
      />
      <View style={styles.headerWideText}>
        <Text.Caption
          size={13}
          tone="secondary"
          value={model.kicker}
          weight="700"
        />
        <Text.Display
          accessibilityRole="header"
          numberOfLines={2}
          size={28}
          testID={ids.title}
          value={model.title}
          weight="800"
        />
        <Text.Caption
          size={13}
          tone="secondary"
          value={model.summaryLine}
          weight="600"
        />
      </View>
      {tag}
      {model.readOnly ? null : (
        <Button.Secondary
          label={t("routines.history.edit")}
          onPress={vm.onEdit}
          size="detail"
          strong
          testID={ids.edit}
        />
      )}
    </View>
  );
}

export default HistoryHeader;
