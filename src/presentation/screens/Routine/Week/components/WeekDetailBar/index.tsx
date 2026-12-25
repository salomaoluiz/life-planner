import { View } from "react-native";

import { Avatar, Badge, Button, Card, Text } from "@components";
import { WeekAction } from "@domain/services/routine/routineWeekActions";
import { useTranslation } from "@presentation/i18n";
import StockLines from "@screens/Routine/components/StockLines";
import routineTestIds from "@screens/Routine/testIds";
import { WeekDetailUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekDetailBarProps {
  detail?: WeekDetailUI;
  onAction: (name: WeekAction) => void;
}

const ids = routineTestIds.week;
const AVATAR = 40;
const CARD_RADIUS = 18;

// Spec 178 FR 9, 15-16: the detail of the chosen occurrence under the grid: who, what, the state line (in its tone) and
// the actions of the shared menu (the primary one filled).
function WeekDetailBar({ detail, onAction }: WeekDetailBarProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (!detail) {
    return (
      <Text.Caption
        size={12}
        testID={ids.detail}
        tone="secondary"
        value={t("routines.week.pickHint")}
        weight="600"
      />
    );
  }

  return (
    <Card
      cornerRadius={CARD_RADIUS}
      padding="none"
      softAccent
      testID={ids.detail}
    >
      <View style={styles.detailBody}>
        <Avatar
          diameter={AVATAR}
          name={detail.person.neutral ? "·" : detail.person.name}
          neutral={detail.person.neutral}
        />
        <View style={styles.detailText}>
          <Text.BodyStrong size={16} value={detail.name} weight="800" />
          <Text.Caption
            size={13}
            tone="secondary"
            value={detail.meta}
            weight="700"
          />
          <Text.Caption
            size={13}
            tone={detail.stateTone}
            value={detail.stateLabel}
            weight="800"
          />
          {detail.reason ? (
            <Text.Caption
              size={13}
              testID={ids.detailReason}
              tone="secondary"
              value={detail.reason}
              weight="700"
            />
          ) : null}
          {detail.badge ? (
            <Badge
              label={detail.badge.label}
              tone={detail.badge.tone}
              variant="soft"
            />
          ) : null}
          <StockLines
            items={detail.stockItems}
            left
            mode={detail.stockMode}
            taskId={detail.taskId}
            testIDs={ids}
          />
        </View>
        <View style={styles.actions}>
          {detail.actions.map((action) => {
            const Component = action.primary ? Button.Primary : Button.Outline;

            return (
              <Component
                key={action.name}
                label={action.label}
                onPress={() => onAction(action.name)}
                size="detail"
                strong
                testID={ids.detailAction(action.name)}
              />
            );
          })}
        </View>
      </View>
    </Card>
  );
}

export default WeekDetailBar;
