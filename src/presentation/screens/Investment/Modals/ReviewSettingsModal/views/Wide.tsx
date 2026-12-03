import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ChipGroup,
  ErrorState,
  FormColumns,
  SwitchRow,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useTranslation } from "@presentation/i18n";
import { WINDOW_PRESETS } from "@screens/Investment/Reviews/models/reviewsModel";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import { ReviewSettingsModalVM } from "../hooks";

// "Review settings": the settings on the left, the preview of the agenda on the right (one column on the phone).
function Wide({ vm }: AdaptiveViewProps<ReviewSettingsModalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    other: { width: 120 },
    stat: { flexBasis: 100, flexGrow: 1, gap: spacing.xxs },
  });
  const options = WINDOW_PRESETS.map((months) => ({
    label: t("investment.reviews.settings.months", { count: months }),
    testID: reviewsTestIds.settings.months(months),
    value: String(months),
  }));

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
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    return (
      <FormColumns
        left={
          <View style={styles.body}>
            <SwitchRow
              hint={t("investment.reviews.settings.enabledHelp")}
              label={t("investment.reviews.settings.enabled")}
              onToggle={vm.onEnabledChange}
              testID={reviewsTestIds.settings.enabled}
              value={vm.enabled}
            />
            <Text.BodyStrong value={t("investment.reviews.settings.every")} />
            <ChipGroup
              mode="single"
              onChange={(value) => vm.onMonthsChange(Number(value))}
              options={options}
              value={String(vm.months)}
            />
            <View style={styles.other}>
              <TextField
                error={
                  vm.otherInvalid
                    ? t("investment.reviews.settings.windowInvalid")
                    : undefined
                }
                keyboardType="number-pad"
                label={t("investment.reviews.settings.other")}
                onChangeText={vm.onOtherChange}
                placeholder="1–24"
                testID={reviewsTestIds.settings.other}
                value={vm.otherText}
              />
            </View>
            <SwitchRow
              hint={t("investment.reviews.settings.reminderHelp")}
              label={t("investment.reviews.settings.reminder")}
              onToggle={vm.onReminderChange}
              testID={reviewsTestIds.settings.reminder}
              value={vm.reminder}
            />
          </View>
        }
        right={
          <View style={styles.body}>
            <Text.BodyStrong value={t("investment.reviews.settings.preview")} />
            <Card variant="raised">
              <View style={styles.grid}>
                <View style={styles.stat}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.reviews.settings.previewAssets")}
                  />
                  <Text.BodyStrong value={String(vm.assets)} />
                </View>
                <View style={styles.stat}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.reviews.settings.previewEvery")}
                  />
                  <Text.BodyStrong
                    value={t("investment.reviews.settings.previewDays", {
                      days: vm.averageDays,
                    })}
                  />
                </View>
                <View style={styles.stat}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.reviews.settings.perMonth")}
                  />
                  <Text.BodyStrong value={`~${vm.perMonth}`} />
                </View>
              </View>
            </Card>
            {(["spread", "free", "redraw", "respread"] as const).map((rule) => (
              <Text.Body
                key={rule}
                tone="secondary"
                value={`• ${t(`investment.reviews.settings.rules.${rule}`)}`}
              />
            ))}
            {vm.failure ? (
              <Text.Body
                tone="expense"
                value={t(vm.failure.key, vm.failure.params)}
              />
            ) : null}
          </View>
        }
        testID={reviewsTestIds.settings.root}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.settings.cancel")}
      footer={
        <Button.Primary
          disabled={vm.otherInvalid}
          fullWidth
          label={t("investment.reviews.settings.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={reviewsTestIds.settings.save}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.reviews.settings.title", {
        owner:
          vm.owner?.type === OwnerType.USER || !vm.owner
            ? t("financial.common.personal")
            : vm.owner.name,
      })}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
