import { ScrollView, StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Card,
  ChipGroup,
  Divider,
  ErrorState,
  Highlight,
  Screen,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  MatrixHistoryAnswer,
  MatrixHistoryColumn,
  MatrixHistoryRow,
} from "@domain/entities/investment/MatrixEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { INVESTMENT_MAX_WIDTH } from "@screens/Investment/constants";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import { formatDay } from "@screens/Investment/models/format";

import { MatrixHistoryVM } from "../hooks";

const LABEL_WIDTH = 280;
const CELL_WIDTH = 120;
const TONES = {
  ABSENT: "neutral",
  BLANK: "neutral",
  NO: "expense",
  UNKNOWN: "neutral",
  YES: "income",
} as const;
const ANSWER_KEYS: Record<MatrixHistoryAnswer, TranslationKeys> = {
  ABSENT: "investment.matrix.history.absent",
  BLANK: "investment.matrix.answer.blank",
  NO: "investment.matrix.answer.no",
  UNKNOWN: "investment.matrix.answer.unknown",
  YES: "investment.matrix.answer.yes",
};

type QuestionRow = Extract<MatrixHistoryRow, { kind: "QUESTION" }>;

// "Histórico da Matriz": the question × review grid on web and tablet (changed cells tinted and tagged, text in every
// chip), one review at a time with arrows on the phone.
function Wide({ vm }: AdaptiveViewProps<MatrixHistoryVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { density } = useDensity();
  const { spacing } = useKitTheme();
  const compact = density === "compact";
  const styles = StyleSheet.create({
    blocks: { gap: spacing.md, paddingBottom: spacing.xxl },
    cell: {
      alignItems: "center",
      justifyContent: "center",
      padding: spacing.xs,
      width: CELL_WIDTH,
    },
    groupRow: { flexDirection: "row" },
    label: {
      gap: spacing.xxs,
      justifyContent: "center",
      padding: spacing.xs,
      width: LABEL_WIDTH,
    },
    phoneLabel: { flex: 1, padding: spacing.xs },
    row: { alignItems: "center", flexDirection: "row" },
    toolbar: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
  });

  function answerBadge(answer: MatrixHistoryAnswer) {
    return <Badge label={t(ANSWER_KEYS[answer])} tone={TONES[answer]} />;
  }
  function scoreLine(column: MatrixHistoryColumn) {
    if (column.score === null) {
      return "—";
    }

    return column.failed
      ? `${column.score} · ${t("investment.matrix.failed")}`
      : String(column.score);
  }
  function renderRow(row: MatrixHistoryRow, position: number) {
    if (row.kind === "GROUP") {
      return (
        <View key={`g-${position}`} style={styles.groupRow}>
          <View style={styles.label}>
            <Text.BodyStrong value={row.name} />
          </View>
          {row.cells.map((cell, cellIndex) => (
            <View key={cellIndex} style={styles.cell}>
              <Text.Caption tone="secondary" value={cell} />
            </View>
          ))}
        </View>
      );
    }

    return (
      <View key={`q-${position}`}>
        <Divider />
        <View style={styles.row}>
          <View style={styles.label}>
            <Text.Body value={row.text} />
            {row.previousTexts.length > 0 ? (
              <Text.Caption
                tone="secondary"
                value={row.previousTexts.join(" / ")}
              />
            ) : null}
          </View>
          {row.cells.map((cell, cellIndex) => (
            <View key={cellIndex} style={styles.cell}>
              <Highlight active={cell.changed} outlined tone="warning">
                {answerBadge(cell.answer)}
              </Highlight>
            </View>
          ))}
        </View>
      </View>
    );
  }
  function renderGrid() {
    return (
      <ScrollView horizontal>
        <View>
          <View style={styles.row}>
            <View style={styles.label} />
            {vm.columns.map((column, position) => (
              <View key={column.reviewId} style={styles.cell}>
                <Text.BodyStrong
                  value={formatDay(column.reviewedOn, localeTag)}
                />
                <Text.Caption tone="secondary" value={scoreLine(column)} />
                <Text.Caption tone="secondary" value={column.byName} />
                {position === 0 && !vm.hasNewer ? (
                  <Badge
                    label={t("investment.matrix.history.latest")}
                    tone="accent"
                  />
                ) : null}
              </View>
            ))}
          </View>
          {vm.rows.map((row, position) => renderRow(row, position))}
        </View>
      </ScrollView>
    );
  }
  function renderPhone() {
    const column: MatrixHistoryColumn | undefined = vm.columns[vm.index];

    if (!column) {
      return null;
    }
    const questions = vm.rows.filter(
      (row): row is QuestionRow => row.kind === "QUESTION",
    );

    return (
      <View style={styles.blocks}>
        <View style={styles.toolbar}>
          <Button.Ghost
            disabled={vm.index >= vm.columns.length - 1}
            icon="chevron-left"
            label={t("investment.matrix.history.older")}
            onPress={() => vm.onIndexChange(vm.index + 1)}
          />
          <Text.BodyStrong
            value={t("investment.matrix.history.position", {
              index: vm.index + 1,
              total: vm.columns.length,
            })}
          />
          <Button.Ghost
            disabled={vm.index === 0}
            icon="chevron-right"
            label={t("investment.matrix.history.newer")}
            onPress={() => vm.onIndexChange(vm.index - 1)}
          />
        </View>
        <Card>
          <Text.BodyStrong
            value={`${formatDay(column.reviewedOn, localeTag)} · ${scoreLine(column)}`}
          />
          <Text.Caption tone="secondary" value={column.byName} />
          {column.note ? <Text.Body value={column.note} /> : null}
        </Card>
        {questions.map((row) => {
          const cell = row.cells[vm.index];

          return cell ? (
            <Highlight
              active={cell.changed}
              key={row.questionId ?? row.text}
              outlined
              tone="warning"
            >
              <View style={styles.row}>
                <View style={styles.phoneLabel}>
                  <Text.Body value={row.text} />
                </View>
                {answerBadge(cell.answer)}
              </View>
            </Highlight>
          ) : null;
        })}
      </View>
    );
  }
  function renderBody() {
    if (vm.isError) {
      return (
        <ErrorState
          message={t("investment.matrix.error")}
          onRetry={vm.onRetry}
          retryLabel={t("investment.reviews.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.blocks}>
        <View style={styles.toolbar}>
          <Button.Secondary
            icon={vm.changedOnly ? "check" : undefined}
            label={t("investment.matrix.history.onlyChanged")}
            onPress={vm.onChangedOnly}
            testID={matrixTestIds.history.changedOnly}
          />
          <ChipGroup
            layout="scroll"
            mode="single"
            onChange={vm.onGroupChange}
            options={[
              { label: t("investment.matrix.history.allGroups"), value: "ALL" },
              ...vm.groups.map((group) => ({
                label: group.name,
                value: group.id,
              })),
            ]}
            value={vm.groupId ?? "ALL"}
          />
        </View>
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.history.legend", {
            shown: vm.columns.length,
            total: vm.totalReviews,
          })}
        />
        {compact ? renderPhone() : renderGrid()}
        <View style={styles.toolbar}>
          <Button.Secondary
            disabled={!vm.hasNewer}
            icon="chevron-left"
            label={t("investment.matrix.history.newer")}
            onPress={vm.onNewer}
            testID={matrixTestIds.history.previous}
          />
          <Button.Secondary
            disabled={!vm.hasOlder}
            icon="chevron-right"
            label={t("investment.matrix.history.older")}
            onPress={vm.onOlder}
            testID={matrixTestIds.history.next}
          />
        </View>
      </View>
    );
  }

  return (
    <Screen
      maxWidth={INVESTMENT_MAX_WIDTH}
      scroll
      testID={matrixTestIds.history.root}
    >
      <View style={styles.blocks}>
        <Button.Ghost
          icon="arrow-left"
          inline
          label={t("investment.detail.back")}
          onPress={vm.onBack}
        />
        <Text.Heading value={t("investment.matrix.history.title")} />
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
