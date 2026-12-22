import { View } from "react-native";

import { Badge, Button, Card, IconTile, ProgressBar, Text } from "@components";
import { GoalSummaryEntity } from "@domain/entities/financial/GoalEntity";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import {
  deadlineParams,
  formatMoney,
  goalSourcesLine,
  monthLine,
  percentText,
  STATE_KEYS,
  STATE_TONES,
} from "../models/goalFormat";
import useStyles from "../styles";
import goalsTestIds from "../testIds";

interface Props {
  goal: GoalSummaryEntity;
  languageTag: string;
  onArchive: (id: string) => void;
  onChangeDeadline: (id: string) => void;
  onOpen: (id: string) => void;
  onReactivate: (id: string) => void;
  today: string;
}

// Spec 168 FR 25 and the "Objetivos" artboard: icon, name, sources, state pill, saved of target, bar, deadline and the
// month line (or the short card of an archived goal with "Reativar").
function GoalCard({
  goal,
  languageTag,
  onArchive,
  onChangeDeadline,
  onOpen,
  onReactivate,
  today,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const line = monthLine(goal, languageTag, today);

  if (goal.archived) {
    return (
      <View style={styles.card}>
        <Card testID={goalsTestIds.card(goal.id)}>
          <View style={styles.cardHeader}>
            <IconTile
              color={goal.color ?? undefined}
              name={goal.icon ?? undefined}
              tone="accent"
            />
            <View style={styles.cardHeaderText}>
              <Text.Heading value={goal.name} />
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.archivedMeta", {
                  amount: formatMoney(goal.saved, languageTag),
                  target: formatMoney(goal.target, languageTag),
                })}
              />
            </View>
            <Button.Secondary
              label={t("financial.goals.action.reactivate")}
              onPress={() => onReactivate(goal.id)}
              testID={goalsTestIds.reactivate(goal.id)}
            />
          </View>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Card
        accessibilityLabel={goal.name}
        onPress={() => onOpen(goal.id)}
        testID={goalsTestIds.card(goal.id)}
      >
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <IconTile
              color={goal.color ?? undefined}
              name={goal.icon ?? undefined}
              tone="accent"
            />
            <View style={styles.cardHeaderText}>
              <Text.Heading value={goal.name} />
              <Text.Caption
                numberOfLines={1}
                tone="secondary"
                value={goalSourcesLine(goal.sources)}
              />
            </View>
            <Badge
              label={t(STATE_KEYS[goal.state])}
              tone={STATE_TONES[goal.state]}
            />
          </View>
          <View style={styles.cardMoney}>
            <Text.Body
              value={t("financial.goals.savedOf", {
                percent: percentText(goal.percentBp),
                saved: formatMoney(goal.saved, languageTag),
                target: formatMoney(goal.target, languageTag),
              })}
            />
          </View>
          <ProgressBar
            accessibilityLabel={t("financial.goals.savedOf", {
              percent: percentText(goal.percentBp),
              saved: formatMoney(goal.saved, languageTag),
              target: formatMoney(goal.target, languageTag),
            })}
            progress={goal.percentBp / 10000}
            tone={goal.state === "OVERDUE" ? "expense" : "accent"}
          />
          <View style={styles.cardFooter}>
            <Text.Caption
              tone="secondary"
              value={t(
                pluralKey("financial.goals.deadline", goal.monthsLeft),
                deadlineParams(goal, languageTag),
              )}
            />
            {line ? (
              <View style={styles.footerEnd}>
                <Text.Caption
                  tone={goal.state === "OVERDUE" ? "expense" : "secondary"}
                  value={t(line.key, line.params)}
                />
                {line.action === "archive" ? (
                  <Button.Ghost
                    inline
                    label={t("financial.goals.action.archive")}
                    onPress={() => onArchive(goal.id)}
                    testID={goalsTestIds.archive(goal.id)}
                  />
                ) : null}
                {line.action === "changeDeadline" ? (
                  <Button.Ghost
                    inline
                    label={t("financial.goals.changeDeadline")}
                    onPress={() => onChangeDeadline(goal.id)}
                    testID={goalsTestIds.changeDeadline(goal.id)}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      </Card>
    </View>
  );
}

export type { Props as GoalCardProps };
export default GoalCard;
