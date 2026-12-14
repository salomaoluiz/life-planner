import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Callout,
  Card,
  ErrorState,
  Switch,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import travelTestIds from "@screens/Travel/testIds";

import { NoticesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.notices;

// Spec 157 FR 21: two columns on a wide screen (left: the mute, the enabled types, the time zone; right: the next timed
// reminders), one compact column in a bottom sheet on a phone.
function Wide({ vm }: AdaptiveViewProps<NoticesVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  function renderSettings() {
    return (
      <View style={styles.column}>
        <Card padding="sm">
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text.BodyStrong value={t("travel.notices.receive")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.notices.onlyMe")}
              />
            </View>
            <Switch
              initialStatus={vm.isReceiving}
              onToggle={vm.onReceive}
              testID={ids.mute}
            />
          </View>
        </Card>
        {vm.isReceiving ? null : (
          <Callout tone="warning">
            <Text.Body value={t("travel.notices.mutedWarning")} />
          </Callout>
        )}
        <Text.Overline value={t("travel.notices.typesOn")} />
        <View style={styles.chips}>
          {vm.types.map((item) => (
            <Badge
              key={item.type}
              label={t(`notifications.type.${item.type}` as TranslationKeys)}
              tone={item.enabled ? "accent" : "neutral"}
            />
          ))}
        </View>
        <Button.Ghost
          inline
          label={t("travel.notices.changeInSettings")}
          onPress={vm.onSettings}
          testID={ids.settings}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.notices.timeZone", { zone: vm.timeZone })}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.notices.timeZoneHint")}
        />
      </View>
    );
  }

  function renderUpcoming() {
    if (vm.loadFailed) {
      return (
        <ErrorState
          message={t("travel.calendar.loadError")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.calendar.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }

    return (
      <View
        style={[styles.column, vm.isReceiving ? undefined : styles.greyed]}
        testID={ids.upcoming}
      >
        <Text.Overline value={t("travel.notices.upcoming")} />
        {vm.upcoming.length === 0 ? (
          <Text.Caption tone="secondary" value={t("travel.notices.empty")} />
        ) : (
          vm.upcoming.map((item) => (
            <Card
              key={`${item.bookingId}-${item.offsetKey}-${item.fireAtLocal}`}
              padding="sm"
            >
              <View style={styles.group}>
                <Text.Caption
                  tone="secondary"
                  value={item.fireAtLocal.replace("T", " ")}
                />
                <Text.BodyStrong value={item.title} />
                {item.subtitle ? (
                  <Text.Caption tone="secondary" value={item.subtitle} />
                ) : null}
              </View>
            </Card>
          ))
        )}
        {vm.failed ? (
          <Text.Caption tone="expense" value={t("travel.calendar.loadError")} />
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={
        vm.trip
          ? [vm.trip.name, vm.range].filter(Boolean).join(" · ")
          : undefined
      }
      testID={ids.sheet}
      title={t("travel.notices.title")}
      visible
    >
      <View style={compact ? styles.columnsCompact : styles.columns}>
        {renderSettings()}
        {renderUpcoming()}
      </View>
      <Button.Primary
        fullWidth
        label={t("travel.notices.done")}
        onPress={vm.onClose}
        testID={ids.done}
      />
    </BottomSheet>
  );
}

export default Wide;
