import { StyleSheet, View } from "react-native";

import { Badge, Callout, Card, ProgressBar, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import { formatDay } from "@screens/Investment/models/format";
import {
  LiveGroupResult,
  MATRIX_RULE_CHANGED_ON,
} from "@screens/Investment/models/matrixScore";

import { ReviewModalVM } from "../hooks";

const NEUTRAL = 50;

// The score of the matrix (spec 142 FR 13-15, 26; spec 170 FR 7, 9): the big number, Approved or Failed, the change
// against the previous review, a bar with a tick at 50 ("0 / 50 neutral / 100"), one line per group and the rule.
function MatrixScoreCard({ vm }: { vm: ReviewModalVM }) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const { live, previous } = vm.matrix;
  const styles = StyleSheet.create({
    big: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    body: { gap: spacing.sm },
    line: {
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    scale: { flexDirection: "row", justifyContent: "space-between" },
  });
  const delta =
    previous?.score !== null &&
    previous?.score !== undefined &&
    live.score !== null
      ? live.score - previous.score
      : null;

  // "8 yes · 2 no · 1 don't know" or, while a question is blank, "2 left".
  function summary(group: LiveGroupResult): string {
    if (group.blank > 0) {
      return t("investment.matrix.lineMissing", { count: group.blank });
    }

    return [
      group.yes > 0 ? t("investment.matrix.lineYes", { count: group.yes }) : "",
      group.no > 0 ? t("investment.matrix.lineNo", { count: group.no }) : "",
      group.unknown > 0
        ? t("investment.matrix.lineUnknown", { count: group.unknown })
        : "",
    ]
      .filter((part) => part !== "")
      .join(" · ");
  }

  return (
    <Card testID={matrixTestIds.review.score}>
      <View style={styles.body}>
        <Text.Caption tone="secondary" value={t("investment.matrix.score")} />
        <View style={styles.big}>
          <Text.Display
            value={live.score === null ? "—" : String(live.score)}
          />
          {live.score === null ? null : (
            <Badge
              label={
                live.failed
                  ? t("investment.matrix.failed")
                  : t("investment.matrix.approved")
              }
              tone={live.failed ? "expense" : "income"}
            />
          )}
          {delta !== null && delta !== 0 ? (
            <Text.Caption
              tone="secondary"
              value={t("investment.matrix.delta", {
                delta: delta > 0 ? `+${delta}` : String(delta),
              })}
            />
          ) : null}
        </View>
        {delta !== null && vm.matrix.ruleChanged ? (
          <Text.Caption
            testID={matrixTestIds.review.ruleChanged}
            tone="secondary"
            value={t("investment.matrix.ruleChanged", {
              date: formatDay(MATRIX_RULE_CHANGED_ON, localeTag),
            })}
          />
        ) : null}
        {live.score === null ? null : (
          <>
            <ProgressBar
              accessibilityLabel={t("investment.matrix.score")}
              markAt={NEUTRAL / 100}
              progress={live.score / 100}
              tone={live.failed ? "expense" : "accent"}
            />
            <View style={styles.scale}>
              <Text.Caption tone="secondary" value="0" />
              <Text.Caption
                tone="secondary"
                value={t("investment.matrix.neutral")}
              />
              <Text.Caption tone="secondary" value="100" />
            </View>
          </>
        )}
        {live.failed ? (
          <>
            {live.failingQuestions.map((item) => (
              <Callout
                key={`${item.groupName}-${item.questionText}`}
                tone="expense"
              >
                <Text.Body
                  value={t("investment.matrix.failedBecause", {
                    group: item.groupName,
                    question: item.questionText,
                  })}
                />
              </Callout>
            ))}
            {live.wouldBe !== null ? (
              <Text.Caption
                tone="secondary"
                value={t("investment.matrix.wouldBe", { score: live.wouldBe })}
              />
            ) : null}
          </>
        ) : null}
        {live.perGroup.map((group) => (
          <View key={group.groupId} style={styles.line}>
            <Text.Caption
              value={
                group.kind === "WEIGHTED" && group.weight !== null
                  ? `${group.name} · ${group.weight}x`
                  : group.name
              }
            />
            <Text.Caption
              tone={group.blank > 0 ? "warning" : "secondary"}
              value={summary(group)}
            />
          </View>
        ))}
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.scoreRule")}
        />
      </View>
    </Card>
  );
}

export default MatrixScoreCard;
