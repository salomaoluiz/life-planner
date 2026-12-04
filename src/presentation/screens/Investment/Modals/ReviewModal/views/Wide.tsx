import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ErrorState,
  FormColumns,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import {
  formatDay,
  formatMoney,
  formatQuantity,
  formatShare,
} from "@screens/Investment/models/format";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import MatrixBlock from "../components/MatrixBlock";
import MatrixScoreCard from "../components/MatrixScoreCard";
import { REVIEW_NOTE_MAX, ReviewModalVM } from "../hooks";

// "Mark as reviewed": two columns on web and tablet (snapshot left, note and score right), one on the phone.
function Wide({ vm }: AdaptiveViewProps<ReviewModalVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    footer: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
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

    return (
      <FormColumns
        left={vm.matrix.hasMatrix ? <MatrixBlock vm={vm} /> : snapshot}
        right={
          <View style={styles.body}>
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
        }
        testID={reviewsTestIds.modal.root}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.modal.cancel")}
      footer={
        <View style={styles.footer}>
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
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.reviews.modal.title", { name })}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
