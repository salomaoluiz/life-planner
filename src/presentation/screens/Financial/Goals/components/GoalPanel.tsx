import { View } from "react-native";

import { Button, Card, Text } from "@components";
import { GoalItemPanelEntity } from "@domain/entities/financial/GoalEntity";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import { formatMoney, monthText, nextMonthOf } from "../models/goalFormat";
import { goalChips, goalEffect } from "../models/goalRecord";
import useStyles from "../styles";

const TEST_ID = "financial.transaction.goalPanel";
const EFFECT_KEYS = {
  ahead: {
    hint: "financial.goals.panel.hintAhead",
    title: "financial.goals.panel.ahead",
  },
  complete: {
    hint: "financial.goals.panel.hintComplete",
    title: "financial.goals.panel.complete",
  },
  left: {
    hint: "financial.goals.panel.hintLeft",
    title: "financial.goals.panel.left",
  },
} as const;

interface Props {
  // What this record is (the typed amount; the gross of an operation).
  amountCents: number;
  goal: GoalItemPanelEntity;
  // What the item still asks (the chips start from it).
  itemAmount: number;
  onAmount?: (cents: number) => void;
}

// Spec 168 FR 16 and the "Lançar" artboard: the month amount, what already came in, this record and its effect on the
// item ("Restam R$ X no item de {mês}", "{Mês} completo", "{Mês} completo + R$ X adiantados"), with amount chips.
function GoalPanel({ amountCents, goal, itemAmount, onAmount }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const month = monthText(goal.month, languageTag);
  const effect = goalEffect(goal, amountCents);
  const chips = goalChips(goal, itemAmount);

  return (
    <View testID={TEST_ID}>
      <Card variant="raised">
        <View style={styles.cardBody}>
          <Text.Heading
            value={t("financial.goals.panel.title", { month, name: goal.name })}
          />
          <View style={styles.panelRow}>
            <Text.Body value={t("financial.goals.panel.monthAmount")} />
            <Text.BodyStrong value={formatMoney(goal.needed, languageTag)} />
          </View>
          <View style={styles.panelRow}>
            <Text.Body value={t("financial.goals.panel.cameIn", { month })} />
            <Text.BodyStrong value={formatMoney(goal.cameIn, languageTag)} />
          </View>
          <View style={styles.panelRow}>
            <Text.Body value={t("financial.goals.panel.thisRecord")} />
            <Text.BodyStrong value={formatMoney(amountCents, languageTag)} />
          </View>
          {onAmount && chips.length > 0 ? (
            <View style={styles.footerEnd}>
              {chips.map((chip) => (
                <Button.Secondary
                  key={chip}
                  label={formatMoney(chip, languageTag)}
                  onPress={() => onAmount(chip)}
                  testID={`${TEST_ID}.chip.${chip}`}
                />
              ))}
            </View>
          ) : null}
          <Text.BodyStrong
            testID={`${TEST_ID}.effect`}
            tone={effect.kind === "left" ? "warning" : "income"}
            value={t(EFFECT_KEYS[effect.kind].title, {
              amount: formatMoney(
                "amount" in effect ? effect.amount : 0,
                languageTag,
              ),
              month,
            })}
          />
          <Text.Caption
            tone="secondary"
            value={t(EFFECT_KEYS[effect.kind].hint, {
              next: monthText(nextMonthOf(goal.month), languageTag),
            })}
          />
        </View>
      </Card>
    </View>
  );
}

export type { Props as GoalPanelProps };
export default GoalPanel;
