import { View } from "react-native";

import { Card, ProgressBar, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "./styles";

export interface ProgressCardProps {
  done: number;
  skipped: number;
  // "N of M done today" on today's view, "N of M done" on another day.
  today: boolean;
  total: number;
}

const ids = routineTestIds.today;

// Spec 174 FR 24: "N of M done today" (M without the skipped ones), "K skipped" when there are some, and the bar.
function ProgressCard(props: ProgressCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const label = t(
    props.today ? "routines.today.progress" : "routines.today.doneShort",
    { done: props.done, total: props.total },
  );

  return (
    <Card padding="sm" testID={ids.progress}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text.BodyStrong value={label} />
          {props.skipped > 0 ? (
            <Text.Caption
              testID={ids.progressSkipped}
              tone="secondary"
              value={t(
                pluralKey("routines.today.skippedCount", props.skipped),
                {
                  count: props.skipped,
                },
              )}
            />
          ) : null}
        </View>
        <ProgressBar
          accessibilityLabel={label}
          progress={props.total === 0 ? 0 : props.done / props.total}
          tone="income"
        />
      </View>
    </Card>
  );
}

export default ProgressCard;
