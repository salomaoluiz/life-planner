import { StyleSheet, View } from "react-native";

import { Badge, Callout, Card, ProgressBar, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import { ReviewModalVM } from "../hooks";

// The score of the matrix (spec 142 FR 13-15, 26): the big number, Approved or Failed, the change against the previous
// review, a bar and the lines of each group ("now · before").
function MatrixScoreCard({ vm }: { vm: ReviewModalVM }) {
  const { t } = useTranslation();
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
  });
  const delta =
    previous?.score !== null &&
    previous?.score !== undefined &&
    live.score !== null
      ? live.score - previous.score
      : null;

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
        {live.score === null ? null : (
          <ProgressBar
            accessibilityLabel={t("investment.matrix.score")}
            progress={live.score / 100}
            tone={live.failed ? "expense" : "accent"}
          />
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
        {live.perGroup.map((group) => {
          const before = previous?.perGroup.find(
            (item) => item.groupId === group.groupId,
          );

          return (
            <View key={group.groupId} style={styles.line}>
              <Text.Caption value={group.name} />
              <Text.Caption
                tone="secondary"
                value={`${group.yes}/${group.answered}${
                  before ? ` · ${before.yes}/${before.answered}` : ""
                }`}
              />
            </View>
          );
        })}
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.scoreRule")}
        />
      </View>
    </Card>
  );
}

export default MatrixScoreCard;
