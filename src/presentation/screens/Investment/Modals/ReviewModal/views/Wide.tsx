import { useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ErrorState,
  FormColumns,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import matrixTestIds from "@screens/Investment/Matrix/testIds";
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatShare,
} from "@screens/Investment/models/format";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";
import SectorDialog from "@screens/Investment/Sector";

import MatrixBlock from "../components/MatrixBlock";
import MatrixScoreCard from "../components/MatrixScoreCard";
import SupportPanel from "../components/SupportPanel";
import { REVIEW_NOTE_MAX, ReviewModalVM } from "../hooks";

// "Mark as reviewed": two columns on web and tablet (snapshot left, note and score right), one on the phone. With a
// matrix the sheet is fluid (grows with the window); spec 170: from 1200 px it has three columns (matrix 1.4, "Data to
// answer" panel 1, score and note 0.85), below that the panel is the first block of the right column (collapsible) and
// on the phone it is a sheet opened by the "Data" button.
function Wide({ vm }: AdaptiveViewProps<ReviewModalVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
  const matrixScroll = useRef<ScrollView>(null);
  const hasPanel = vm.matrix.hasMatrix && !compact;
  const styles = StyleSheet.create({
    bar: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.md,
      justifyContent: "space-between",
    },
    barScore: { gap: spacing.xxs },
    body: { gap: spacing.md },
    footer: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
    hint: { flexBasis: 240, flexGrow: 1, flexShrink: 1 },
    stat: { flexBasis: 140, flexGrow: 1, gap: spacing.xxs },
  });
  const detail = vm.detail;
  const position = detail?.position;
  const name = detail ? (detail.ticker ?? detail.name) : "";

  function scoreHelper() {
    if (!vm.matrix.hasMatrix || !vm.matrix.suggested) {
      return undefined;
    }

    return vm.matrix.live.failed
      ? t("investment.matrix.suggestedFailed")
      : t("investment.matrix.suggested", { score: vm.detail?.score ?? "—" });
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("investment.reviews.error")}
          onRetry={vm.onClose}
          retryLabel={t("investment.form.close")}
        />
      );
    }
    if (vm.isLoading || !detail || !position) {
      return <Skeleton.ListItem />;
    }

    const snapshot = (
      <View style={styles.body}>
        <Text.BodyStrong value={t("investment.reviews.modal.snapshot")} />
        <Card variant="raised">
          <View style={styles.grid}>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.sinceRows.quantity")}
              />
              <Text.BodyStrong
                value={formatQuantity(position.quantity, localeTag)}
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.sinceRows.price")}
              />
              <Text.BodyStrong
                value={
                  position.currentUnitPrice
                    ? formatQuantity(position.currentUnitPrice, localeTag)
                    : "—"
                }
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.value")}
              />
              <Text.BodyStrong
                value={
                  position.currentValue === null
                    ? "—"
                    : formatMoney(
                        position.currentValue,
                        detail.currency,
                        localeTag,
                      )
                }
              />
            </View>
            <View style={styles.stat}>
              <Text.Caption
                tone="secondary"
                value={t("investment.reviews.stats.result")}
              />
              <Text.BodyStrong
                value={
                  position.openResultPercent === null
                    ? "—"
                    : formatShare(position.openResultPercent, localeTag)
                }
              />
            </View>
          </View>
        </Card>
        {vm.last?.note ? (
          <View style={styles.body}>
            <Text.BodyStrong
              value={t("investment.reviews.modal.previousNote")}
            />
            <Text.Body tone="secondary" value={vm.last.note} />
          </View>
        ) : null}
      </View>
    );

    const panel = <SupportPanel collapsible={!vm.threeColumns} vm={vm} />;
    const details = (
      <View style={styles.body}>
        {hasPanel && !vm.threeColumns ? panel : null}
        {vm.matrix.hasMatrix ? (
          <>
            <MatrixScoreCard vm={vm} />
            {snapshot}
          </>
        ) : null}
        <TextField
          counter={t("investment.reviews.modal.noteCounter", {
            count: vm.note.length,
          })}
          error={
            vm.note.length > REVIEW_NOTE_MAX
              ? t("investment.reviews.errors.notesTooLong")
              : undefined
          }
          label={t("investment.reviews.modal.note")}
          minLines={5}
          multiline
          onChangeText={vm.onNoteChange}
          placeholder={t("investment.reviews.modal.notePlaceholder")}
          testID={reviewsTestIds.modal.note}
          value={vm.note}
        />
        <TextField
          error={
            vm.scoreInvalid
              ? t("investment.reviews.settings.windowInvalid")
              : undefined
          }
          helper={scoreHelper()}
          keyboardType="number-pad"
          label={t("investment.reviews.modal.score")}
          onChangeText={vm.onScoreChange}
          testID={reviewsTestIds.modal.score}
          value={vm.scoreText}
        />
        <Card accent>
          <Text.Body
            value={t("investment.reviews.modal.nextRange", {
              from: formatDay(vm.nextFrom, localeTag),
              to: formatDay(vm.nextTo, localeTag),
            })}
          />
        </Card>
        {vm.failure ? (
          <Text.Body
            tone="expense"
            value={t(vm.failure.key, vm.failure.params)}
          />
        ) : null}
      </View>
    );

    // Phone with a matrix (spec 142 FR 26): the matrix first, then the score, the note and the snapshot.
    if (compact && vm.matrix.hasMatrix) {
      return vm.step === "matrix" ? <MatrixBlock vm={vm} /> : details;
    }

    const matrix = (
      <MatrixBlock
        onReveal={
          compact
            ? undefined
            : (offset) =>
                matrixScroll.current?.scrollTo({
                  animated: true,
                  y: Math.max(0, offset - spacing.lg),
                })
        }
        vm={vm}
      />
    );
    const three = hasPanel && vm.threeColumns;

    return (
      <FormColumns
        left={vm.matrix.hasMatrix ? matrix : snapshot}
        leftFlex={three ? 1.4 : 3}
        leftScrollRef={matrixScroll}
        middle={three ? panel : undefined}
        middleFlex={1}
        right={details}
        rightFlex={three ? 0.85 : 2}
        testID={reviewsTestIds.modal.root}
      />
    );
  }

  function renderFooter() {
    if (compact && vm.matrix.hasMatrix && vm.step === "matrix") {
      return (
        <View style={styles.bar}>
          <View style={styles.barScore}>
            <Text.Heading
              value={
                vm.matrix.live.score === null
                  ? "—"
                  : String(vm.matrix.live.score)
              }
            />
            <Text.Caption
              tone="secondary"
              value={
                vm.matrix.live.failed
                  ? t("investment.matrix.failed")
                  : t("investment.matrix.approved")
              }
            />
          </View>
          {vm.matrix.missing > 0 ? (
            <Button.Secondary
              label={t("investment.matrix.nextBlankCount", {
                count: vm.matrix.missing,
              })}
              onPress={vm.onNextBlank}
              testID={matrixTestIds.review.nextBlank}
            />
          ) : (
            <Button.Primary
              label={t("investment.matrix.continue")}
              onPress={vm.onContinue}
              testID={matrixTestIds.review.continue}
            />
          )}
        </View>
      );
    }

    return (
      <View style={styles.footer}>
        {compact && vm.matrix.hasMatrix ? (
          <Button.Ghost
            icon="arrow-left"
            label={t("investment.matrix.backToMatrix")}
            onPress={vm.onBackToMatrix}
          />
        ) : null}
        {vm.matrix.hintCount > 0 ? (
          <View style={styles.hint}>
            <Text.Caption
              testID={reviewsTestIds.modal.answerHint}
              tone="warning"
              value={t("investment.matrix.answerAll", {
                count: vm.matrix.hintCount,
              })}
            />
          </View>
        ) : null}
        <Button.Secondary
          disabled={vm.isSaving}
          label={t("investment.reviews.postpone")}
          loading={vm.isPostponing}
          onPress={vm.onPostpone}
          testID={reviewsTestIds.modal.postpone}
        />
        <Button.Primary
          disabled={!vm.canSave}
          label={t("investment.reviews.markReviewed")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          testID={reviewsTestIds.modal.save}
        />
      </View>
    );
  }

  const sector = vm.panel.sectorAsset;

  return (
    <>
      <BottomSheet
        closeLabel={t("investment.reviews.modal.cancel")}
        footer={renderFooter()}
        onClose={vm.onClose}
        presentation="inline"
        size={vm.matrix.hasMatrix ? "fluid" : "form"}
        title={t("investment.reviews.modal.title", { name })}
        visible
      >
        {renderBody()}
      </BottomSheet>
      {compact && vm.matrix.hasMatrix ? (
        <BottomSheet
          closeLabel={t("investment.form.close")}
          onClose={vm.panel.onSheetClose}
          subtitle={name}
          testID={reviewsTestIds.panel.sheet}
          title={t("investment.review.panel.title")}
          visible={vm.panel.sheetOpen}
        >
          <SupportPanel hideTitle vm={vm} />
        </BottomSheet>
      ) : null}
      {sector && vm.matrix.hasMatrix ? (
        <SectorDialog
          asset={sector}
          onClose={vm.panel.onSectorClose}
          visible={vm.panel.sectorOpen}
        />
      ) : null}
    </>
  );
}

export default Wide;
