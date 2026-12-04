import { StyleSheet, View } from "react-native";

import {
  Badge,
  Button,
  Card,
  Highlight,
  SegmentedControl,
  Text,
  useDensity,
} from "@components";
import Icon from "@components/Icon";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  MatrixAnswer,
  MatrixFormGroup,
} from "@domain/entities/investment/MatrixEntities";
import { useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import { ReviewModalVM } from "../hooks";

const ANSWERS: MatrixAnswer[] = ["YES", "NO", "UNKNOWN"];
const ANSWER_LABELS = {
  NO: "investment.matrix.answer.no",
  UNKNOWN: "investment.matrix.answer.unknown",
  YES: "investment.matrix.answer.yes",
} as const;
const ANSWER_TONES = {
  NO: "expense",
  UNKNOWN: undefined,
  YES: "income",
} as const;

function GroupBadge({ group }: { group: MatrixFormGroup }) {
  const { t } = useTranslation();
  const eliminatory = group.kind === "ELIMINATORY";

  return (
    <Badge
      label={
        eliminatory
          ? t("investment.matrix.eliminatory")
          : t("investment.matrix.weight", { weight: group.weight ?? 1 })
      }
      tone={eliminatory ? "expense" : "accent"}
    />
  );
}

// The matrix of the review (spec 142 FR 26): one collapsible block per group, each question with Yes / No / Don't know
// (tap the chosen one again to clear) and a "changed" marker against the previous answer.
function MatrixBlock({ vm }: { vm: ReviewModalVM }) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const wide = useDensity().density !== "compact";
  const { matrix } = vm;
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    group: { gap: spacing.sm },
    groupHead: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
      minHeight: 44,
    },
    groupTitle: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: spacing.sm,
    },
    head: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    question: { gap: spacing.xs, padding: spacing.xs },
    questionRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.md,
      justifyContent: "space-between",
      padding: spacing.xs,
    },
    // The text keeps at least 220 px: when the pane is narrower the answers drop below it instead of squeezing it.
    questionText: { flex: 1, flexBasis: 220, gap: spacing.xxs, minWidth: 220 },
    segments: { flexShrink: 0, width: 240 },
  });

  function renderQuestions(group: MatrixFormGroup, groupIndex: number) {
    return group.questions.map((question, questionIndex) => {
      const value = matrix.answers[question.id] ?? null;
      const changed = value !== question.previousAnswer;

      return (
        <Highlight active={changed} key={question.id} outlined tone="warning">
          <View style={wide ? styles.questionRow : styles.question}>
            <View style={wide ? styles.questionText : undefined}>
              <Text.Body value={question.text} />
              {question.hint ? (
                <Text.Caption tone="secondary" value={question.hint} />
              ) : null}
              {changed && matrix.previous ? (
                <Badge label={t("investment.matrix.changed")} tone="warning" />
              ) : null}
            </View>
            <View style={wide ? styles.segments : undefined}>
              <SegmentedControl
                accessibilityLabel={question.text}
                onChange={(next) =>
                  vm.onAnswer(question.id, next as MatrixAnswer)
                }
                onSelectedPress={(next) =>
                  vm.onAnswer(question.id, next as MatrixAnswer)
                }
                options={ANSWERS.map((answer) => ({
                  label: t(ANSWER_LABELS[answer]),
                  tone: ANSWER_TONES[answer],
                  value: answer,
                }))}
                testID={matrixTestIds.review.answer(
                  `${groupIndex}-${questionIndex}`,
                )}
                value={value ?? ""}
              />
            </View>
          </View>
        </Highlight>
      );
    });
  }

  return (
    <View style={styles.body} testID={matrixTestIds.review.root}>
      <View style={styles.head}>
        <Text.BodyStrong
          value={t("investment.matrix.reviewHeader", {
            answered: matrix.live.answered,
            total: matrix.live.total,
          })}
        />
        <Button.Ghost
          label={t("investment.matrix.groupsOfAsset")}
          onPress={vm.onEditGroups}
          testID={matrixTestIds.review.groupsLink}
        />
      </View>
      {matrix.groups.map((group, groupIndex) => {
        const open = matrix.open.includes(group.id);
        const result = matrix.live.perGroup.find(
          (item) => item.groupId === group.id,
        );

        return (
          <Card key={group.id} testID={matrixTestIds.review.group(group.id)}>
            <View style={styles.group}>
              <Touchable
                accessibilityLabel={group.name}
                accessibilityRole="button"
                expanded={open}
                onPress={() => vm.onToggleGroup(group.id)}
                testID={`${matrixTestIds.review.group(group.id)}-toggle`}
              >
                <View style={styles.groupHead}>
                  <View style={styles.groupTitle}>
                    <Icon
                      name={open ? "chevron-down" : "chevron-right"}
                      size={20}
                    />
                    <Text.BodyStrong value={group.name} />
                    <GroupBadge group={group} />
                  </View>
                  <Text.Caption
                    tone="secondary"
                    value={`${result?.yes ?? 0}/${result?.answered ?? 0}`}
                  />
                </View>
              </Touchable>
              {open ? renderQuestions(group, groupIndex) : null}
            </View>
          </Card>
        );
      })}
    </View>
  );
}

export default MatrixBlock;
