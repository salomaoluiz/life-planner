import { useEffect, useRef } from "react";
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
import { groupState } from "@screens/Investment/models/matrixScore";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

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
// Waits for the group to open and the rows to be measured before the pane scrolls.
const REVEAL_DELAY_MS = 80;

interface MatrixBlockProps {
  // Scrolls the pane that holds the block so the given offset (px from the top of the block) is in view.
  onReveal?: (offset: number) => void;
  vm: ReviewModalVM;
}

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

// The matrix of the review (spec 142 FR 26, spec 170 FR 12-14): one collapsible block per group, each question with
// Yes / No / Don't know (tap the chosen one again to clear), a "changed" marker against the previous answer, the
// complete / incomplete state of the group (green with a check, orange with "x of y left"), the counter and the
// "next blank" shortcut.
function MatrixBlock({ onReveal, vm }: MatrixBlockProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
  const wide = !compact;
  const { matrix } = vm;
  const cardY = useRef<Record<string, number>>({});
  const rowY = useRef<Record<string, number>>({});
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
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    head: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      justifyContent: "space-between",
    },
    headActions: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    headTitle: { gap: spacing.xxs },
    progress: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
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

  const focusId = matrix.focus?.questionId;
  const focusToken = matrix.focus?.token;

  // The shortcut: the group opens (the view model did it), then the pane scrolls to the row.
  useEffect(() => {
    if (!focusId || !onReveal) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const group = matrix.groups.find((item) =>
        item.questions.some((question) => question.id === focusId),
      );
      const top = (group ? (cardY.current[group.id] ?? 0) : 0) + spacing.md;

      onReveal(top + (rowY.current[focusId] ?? 0));
    }, REVEAL_DELAY_MS);

    return () => clearTimeout(timer);
  }, [focusToken]);

  function renderQuestions(group: MatrixFormGroup, groupIndex: number) {
    return group.questions.map((question, questionIndex) => {
      const value = matrix.answers[question.id] ?? null;
      const changed = value !== question.previousAnswer;
      const blank = value === null;

      return (
        <Highlight
          active={changed || blank}
          key={question.id}
          onLayout={(event) => {
            rowY.current[question.id] = event.nativeEvent.layout.y;
          }}
          outlined={changed}
          testID={matrixTestIds.review.question(question.id)}
          tone="warning"
        >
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
                focusToken={
                  focusId === question.id ? matrix.focus?.token : undefined
                }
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
        <View style={styles.headTitle}>
          <Text.BodyStrong value={t("investment.matrix.name")} />
          <View style={styles.progress}>
            <Text.Caption
              tone="secondary"
              value={t("investment.matrix.answeredOf", {
                answered: matrix.live.total - matrix.missing,
                total: matrix.live.total,
              })}
            />
            {matrix.missing > 0 ? (
              <Text.Caption
                testID={matrixTestIds.review.missing}
                tone="warning"
                value={`· ${t("investment.matrix.missing", {
                  count: matrix.missing,
                })}`}
              />
            ) : null}
          </View>
        </View>
        <View style={styles.headActions}>
          {compact ? (
            <Button.Secondary
              icon="chart-bar"
              label={t("investment.review.panel.open")}
              onPress={vm.panel.onSheetOpen}
              testID={reviewsTestIds.panel.open}
            />
          ) : null}
          {matrix.missing > 0 && !compact ? (
            <Button.Secondary
              label={t("investment.matrix.nextBlank")}
              onPress={vm.onNextBlank}
              testID={matrixTestIds.review.nextBlank}
            />
          ) : null}
          <Button.Ghost
            label={t("investment.matrix.groupsOfAsset")}
            onPress={vm.onEditGroups}
            testID={matrixTestIds.review.groupsLink}
          />
        </View>
      </View>
      {matrix.groups.map((group, groupIndex) => {
        const open = matrix.open.includes(group.id);
        const result = matrix.live.perGroup.find(
          (item) => item.groupId === group.id,
        );
        const state = groupState(group, matrix.answers);

        return (
          <View
            key={group.id}
            onLayout={(event) => {
              cardY.current[group.id] = event.nativeEvent.layout.y;
            }}
          >
            <Card
              testID={matrixTestIds.review.group(group.id)}
              tone={state.complete ? "income" : "warning"}
            >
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
                    {state.total > 0 ? (
                      <Badge
                        icon={state.complete ? "check" : undefined}
                        label={
                          state.complete
                            ? t("investment.matrix.groupComplete", {
                                total: state.total,
                              })
                            : t("investment.matrix.groupMissing", {
                                missing: state.missing,
                                total: state.total,
                              })
                        }
                        testID={matrixTestIds.review.groupStatus(group.id)}
                        tone={state.complete ? "income" : "warning"}
                      />
                    ) : (
                      <Text.Caption
                        tone="secondary"
                        value={`${result?.yes ?? 0}/${result?.answered ?? 0}`}
                      />
                    )}
                  </View>
                </Touchable>
                {open ? renderQuestions(group, groupIndex) : null}
              </View>
            </Card>
          </View>
        );
      })}
    </View>
  );
}

export default MatrixBlock;
