import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  DateField,
  ErrorState,
  FormColumns,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { TripPlanVM } from "../hooks";

const ids = travelTestIds.plan;

// Spec 164 FR 14 and the "Web/Celular · Detalhe da ideia + Planejar esta viagem" artboards: 880 px two columns on
// web/tablet (dates on the left, "Comes along" on the right), one column bottom sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<TripPlanVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
  const styles = StyleSheet.create({
    box: { gap: spacing.sm },
    column: { gap: spacing.md },
    dateField: { flex: compact ? undefined : 1 },
    dates: {
      flexDirection: compact ? "column" : "row",
      gap: spacing.sm,
    },
    hint: { gap: spacing.xs },
  });

  function renderLeft() {
    const hint = vm.prefill
      ? t("travel.idea.plan.hintSuggestedFull", {
          days: vm.prefill.days,
          when: vm.prefill.whenLabel,
        })
      : t("travel.idea.plan.hint");
    const days =
      vm.days > 0
        ? t(pluralKey("travel.idea.days", vm.days), { count: vm.days })
        : undefined;

    return (
      <View style={styles.column}>
        <Text.Body tone="secondary" value={hint} />
        <View style={styles.dates}>
          <View style={styles.dateField}>
            <DateField
              error={vm.startErrorKey ? t(vm.startErrorKey) : undefined}
              label={t("travel.form.start")}
              onChange={vm.onStartChange}
              testID={ids.start}
              value={vm.startDate ? toPickerDate(vm.startDate) : undefined}
            />
          </View>
          <View style={styles.dateField}>
            <DateField
              error={vm.endErrorKey ? t(vm.endErrorKey) : undefined}
              label={t("travel.form.end")}
              minDate={vm.startDate ? toPickerDate(vm.startDate) : undefined}
              onChange={vm.onEndChange}
              testID={ids.end}
              value={vm.endDate ? toPickerDate(vm.endDate) : undefined}
            />
          </View>
        </View>
        {days ? (
          <Text.Caption
            testID={`${ids.sheet}-status`}
            tone="secondary"
            value={t("travel.idea.plan.statusLine", {
              days,
              status: t("travel.status.PLANNING"),
            })}
          />
        ) : null}
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
      </View>
    );
  }

  function renderRight() {
    const lines: string[] = [
      `✓ ${t("travel.idea.comesAlong.general", {
        destinations: vm.destinationsCount,
        travelers: vm.travelersCount,
      })}`,
    ];

    if (vm.placeCount > 0) {
      lines.push(
        `✓ ${t(pluralKey("travel.idea.comesAlong.places", vm.placeCount), {
          count: vm.placeCount,
        })}`,
      );
    }
    if (vm.estimateText) {
      lines.push(
        `✓ ${t("travel.idea.comesAlong.estimate", {
          amount: vm.estimateText,
        })}`,
      );
    } else if (vm.hasNotes) {
      lines.push(`✓ ${t("travel.idea.comesAlong.noteOnly")}`);
    }

    return (
      <Card padding="md" testID={ids.comesAlong} variant="raised">
        <View style={styles.box}>
          <Text.BodyStrong value={t("travel.idea.comesAlong.title")} />
          {lines.map((line) => (
            <Text.Body key={line} value={line} />
          ))}
          <Text.Caption
            tone="secondary"
            value={t("travel.idea.comesAlong.nothingCreated")}
          />
        </View>
      </Card>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      );
    }

    return <FormColumns left={renderLeft()} right={renderRight()} />;
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("travel.idea.plan.confirm")}
          loading={vm.isSaving}
          onPress={vm.onConfirm}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.form.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={vm.tripName || undefined}
      testID={ids.sheet}
      title={t("travel.idea.plan.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
