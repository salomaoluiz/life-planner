import { View } from "react-native";

import { Avatar, Badge, Callout, Card, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RotationNextTurn {
  date: string;
  dateLabel: string;
  isToday: boolean;
  // Spec 177: "swapped", "changed" or "Request sent" on a date of a saved task.
  mark?: string;
  name: string;
  photoUrl?: string;
}

export interface RotationNextTurnsProps {
  compact: boolean;
  turns: RotationNextTurn[];
}

const ids = routineTestIds.taskForm.rotation;

// Spec 175 FR 16: the next 6 due dates with the person of each, recomputed live, and the calendar hint below.
function RotationNextTurns({ compact, turns }: RotationNextTurnsProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();

  return (
    <View style={{ gap: spacing.md }}>
      {turns.length > 0 ? (
        <Card padding="md" testID={ids.next}>
          <View style={{ gap: spacing.xs }}>
            <Text.BodyStrong value={t("routines.tasks.form.rotation.next")} />
            {turns.map((turn, index) => (
              <View
                key={turn.date}
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  gap: spacing.sm,
                  minHeight: compact ? 30 : 32,
                }}
                testID={ids.nextRow(index)}
              >
                <View style={{ width: compact ? 96 : 120 }}>
                  <Text.Caption tone="secondary" value={turn.dateLabel} />
                </View>
                <Avatar name={turn.name} photoUrl={turn.photoUrl} size="xs" />
                <View style={{ flex: 1 }}>
                  <Text.BodyStrong numberOfLines={1} value={turn.name} />
                </View>
                {turn.mark ? (
                  <Badge label={turn.mark} tone="warning" variant="soft" />
                ) : null}
                {turn.isToday ? (
                  <Badge
                    label={t("routines.tasks.form.rotation.today")}
                    tone="income"
                  />
                ) : null}
              </View>
            ))}
          </View>
        </Card>
      ) : null}
      <Callout tone="warning">
        <Text.Caption value={t("routines.tasks.form.rotation.calendarHint")} />
      </Callout>
    </View>
  );
}

export default RotationNextTurns;
