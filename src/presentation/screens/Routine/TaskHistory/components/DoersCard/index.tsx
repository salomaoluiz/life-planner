import { View } from "react-native";

import { PersonBarRow, SurfaceBlock, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import useStyles from "@screens/Routine/TaskHistory/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface DoersCardProps {
  compact?: boolean;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// "Who did it" (family routines only): one bar per person for the chosen period and how many times someone covered.
function DoersCard({ compact, vm }: DoersCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const model = vm.model;

  if (!model || !model.hasStats || model.history.stats?.doers == null) {
    return null;
  }

  const doers = model.doers;

  if (doers.length === 0) {
    return null;
  }

  return (
    <SurfaceBlock
      gap={compact ? 10 : 12}
      testID={ids.doers}
      variant={compact ? "phone" : "web"}
    >
      {compact ? (
        <Text.Heading
          accessibilityRole="header"
          size={15}
          value={`${t("routines.history.doers.title")} · ${model.periodLabel}`}
          weight="800"
        />
      ) : (
        <View style={styles.doersHead}>
          <View style={styles.grow}>
            <Text.Heading
              accessibilityRole="header"
              size={16}
              value={t("routines.history.doers.title")}
              weight="800"
            />
          </View>
          <Text.Caption
            size={13}
            tone="secondary"
            value={model.periodLabel}
            weight="700"
          />
        </View>
      )}
      {doers.map((doer) => (
        <PersonBarRow
          compact={compact}
          count={doer.count}
          initial={doer.initial}
          key={doer.key}
          name={doer.name}
          ratio={doer.ratio}
          testID={ids.doer(doer.key)}
          tone={doer.tone}
        />
      ))}
      {model.coveredLine ? (
        <Text.Caption
          size={12}
          testID={ids.covered}
          tone="secondary"
          value={model.coveredLine}
          weight="600"
        />
      ) : null}
    </SurfaceBlock>
  );
}

export default DoersCard;
