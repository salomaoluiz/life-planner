import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  StatTile,
  Switch,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { formatDay } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { CalendarVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.calendar;

// Spec 153 FR 20 ("Web · Adicionar ao calendário", "Celular · Adicionar ao calendário"): on a wide screen two
// columns (what goes in | the link), on a phone one column.
function Wide({ vm }: AdaptiveViewProps<CalendarVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  const trip = vm.trip;

  function renderOptions() {
    return (
      <View style={styles.column}>
        <Text.Overline value={t("travel.calendar.whatGoesIn")} />
        <Card padding="sm">
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text.BodyStrong value={t("travel.calendar.bookings")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.calendar.bookingsHint", {
                  count: vm.bookingCount,
                })}
              />
            </View>
            <Text.Caption
              tone="secondary"
              value={t("travel.calendar.always")}
            />
          </View>
        </Card>
        <Card padding="sm">
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text.BodyStrong value={t("travel.calendar.itinerary")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.calendar.itineraryHint")}
              />
            </View>
            <Switch
              initialStatus={vm.includeItinerary}
              onToggle={vm.onItinerary}
              testID={ids.itinerary}
            />
          </View>
        </Card>
        <Card padding="sm">
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text.BodyStrong value={t("travel.calendar.trip")} />
              <Text.Caption
                tone="secondary"
                value={
                  trip && trip.startDate && trip.endDate
                    ? t("travel.calendar.tripHint", {
                        end: formatDay(trip.endDate, vm.languageTag, ""),
                        start: formatDay(trip.startDate, vm.languageTag, ""),
                      })
                    : ""
                }
              />
            </View>
            <Switch
              initialStatus={vm.includeTrip}
              onToggle={vm.onTrip}
              testID={ids.trip}
            />
          </View>
        </Card>
        <StatTile
          label={t("travel.calendar.inCalendar")}
          value={t("travel.calendar.events", { count: vm.count })}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.calendar.contentHint")}
        />
      </View>
    );
  }

  function subscribeLabel(): string {
    if (vm.platform === "android") {
      return t("travel.calendar.webcalAndroid");
    }

    return vm.platform === "ios"
      ? t("travel.calendar.webcalIos")
      : t("travel.calendar.webcal");
  }

  function renderSubscribe() {
    const feed = vm.feed;

    if (!feed) {
      return null;
    }

    const meta = feed.lastFetchedAt
      ? t("travel.calendar.meta", {
          ago: vm.lastReadAgo ?? "",
          date: vm.createdOn ?? "",
        })
      : t("travel.calendar.metaNever", { date: vm.createdOn ?? "" });

    return (
      <>
        <Button.Primary
          fullWidth
          label={subscribeLabel()}
          onPress={vm.onSubscribe}
          testID={ids.subscribe}
        />
        {vm.noHandler && vm.platform === "android" ? (
          <Text.Caption
            tone="warning"
            value={t("travel.calendar.androidHint")}
          />
        ) : null}
        {vm.googleEnabled ? (
          <Button.Secondary
            fullWidth
            label={t("travel.calendar.google")}
            onPress={vm.onGoogle}
            testID={ids.google}
          />
        ) : (
          <Text.Caption
            tone="secondary"
            value={t("travel.calendar.googleImport")}
          />
        )}
        {vm.googleEnabled ? null : (
          <Text.Caption tone="secondary" value={t("travel.calendar.vpnHint")} />
        )}
        <Card padding="sm">
          <Text.Caption
            numberOfLines={1}
            testID={ids.link}
            value={vm.urls?.https ?? ""}
          />
        </Card>
        <Button.Secondary
          label={t("travel.calendar.copy")}
          onPress={() => void vm.onCopy()}
          testID={ids.copy}
        />
        <Text.Caption tone="secondary" value={meta} />
        {vm.googleEnabled ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.calendar.googleDelay")}
          />
        ) : null}
        {vm.rotated ? (
          <Text.Caption tone="income" value={t("travel.calendar.rotated")} />
        ) : null}
        <Button.Ghost
          label={t("travel.calendar.rotate")}
          loading={vm.isRotating}
          onPress={vm.onRotateRequest}
          testID={ids.rotate}
        />
        <Button.Ghost
          label={t("travel.calendar.stop")}
          loading={vm.isStopping}
          onPress={vm.onStopRequest}
          testID={ids.stop}
        />
      </>
    );
  }

  function renderLink() {
    if (vm.loadFailed) {
      return (
        <ErrorState
          message={
            vm.isOffline
              ? t("travel.calendar.offline")
              : t("travel.calendar.loadError")
          }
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
      <View style={styles.column}>
        <Text.Overline value={t("travel.calendar.subscribe")} />
        {vm.feed ? (
          renderSubscribe()
        ) : (
          <Card padding="md" variant="dashed">
            <View style={styles.group}>
              <Text.BodyStrong value={t("travel.calendar.noLink")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.calendar.noLinkHint")}
              />
              <Button.Primary
                fullWidth
                label={t("travel.calendar.create")}
                loading={vm.isCreating}
                onPress={vm.onCreate}
                testID={ids.create}
              />
            </View>
          </Card>
        )}
        <Button.Secondary
          fullWidth
          label={t("travel.calendar.download")}
          loading={vm.downloading}
          onPress={vm.onDownload}
          testID={ids.download}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.calendar.downloadHint")}
        />
        {vm.failed ? (
          <Text.Caption tone="expense" value={t("travel.calendar.loadError")} />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={
          trip
            ? [trip.name, vm.range, t(`travel.status.${trip.status}`)].join(
                " · ",
              )
            : undefined
        }
        testID={ids.sheet}
        title={t("travel.calendar.title")}
        visible
      >
        <View style={compact ? styles.columnsCompact : styles.columns}>
          {renderOptions()}
          {renderLink()}
        </View>
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={
          vm.confirming === "stop"
            ? t("travel.calendar.stop")
            : t("travel.calendar.rotate")
        }
        message={
          vm.confirming === "stop"
            ? t("travel.calendar.stopConfirm")
            : t("travel.calendar.rotateConfirm")
        }
        onCancel={vm.onConfirmCancel}
        onConfirm={
          vm.confirming === "stop" ? vm.onConfirmStop : vm.onConfirmRotate
        }
        testID={vm.confirming === "stop" ? ids.stopConfirm : ids.rotateConfirm}
        title={
          vm.confirming === "stop"
            ? t("travel.calendar.stop")
            : t("travel.calendar.rotate")
        }
        visible={!!vm.confirming}
      />
      <Toast
        message={t("travel.calendar.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
    </>
  );
}

export default Wide;
