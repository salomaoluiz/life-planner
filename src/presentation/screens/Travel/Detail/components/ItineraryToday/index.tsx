import { View } from "react-native";

import { Badge, Button, Text, Toast } from "@components";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { useItinerarySummaryViewModel } from "@screens/Travel/Detail/hooks";
import { eventLabelOf } from "@screens/Travel/models/bookingModel";
import travelTestIds from "@screens/Travel/testIds";

import AttachmentOpener from "./AttachmentOpener";
import useStyles from "./styles";

const ids = travelTestIds.detail.itinerary;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 150 FR 23 ("Roteiro hoje"): today's items in order with "✓ Visited" / "Visited" / "Maps ↗", the route of the day,
// "See itinerary" and "Tomorrow: ..."; with no items "Nothing in the itinerary today · Plan the day".
function ItineraryToday({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useItinerarySummaryViewModel(trip, canWrite);
  const row = vm.todayRow;

  if (vm.errorKey || vm.isLoading) {
    return null;
  }

  return (
    <View style={styles.tile} testID={ids.today}>
      <View style={styles.header}>
        <Text.BodyStrong value={t("travel.detail.itinerary.today")} />
        <Button.Ghost
          inline
          label={`${t("travel.itinerary.seeAll")} ›`}
          onPress={vm.onSeeAll}
        />
      </View>
      {!row || row.items.length === 0 ? (
        <View style={styles.actions}>
          <Text.Caption
            tone="secondary"
            value={t("travel.detail.itinerary.nothingToday")}
          />
          <Button.Ghost
            inline
            label={t("travel.detail.itinerary.planDay")}
            onPress={vm.onPlan}
          />
        </View>
      ) : (
        row.items.map((entry) => (
          <View key={entry.item.id} style={styles.actions}>
            <Text.BodyStrong value={entry.time} />
            <View style={styles.body}>
              <Text.Body
                value={
                  entry.booking && entry.item.event
                    ? `${t(`travel.booking.event.${eventLabelOf(entry.booking.kind, entry.item.event)}` as TranslationKeys)} · ${entry.name}`
                    : entry.name
                }
              />
            </View>
            {entry.booking?.confirmationCode ? (
              <Button.Secondary
                label={t("travel.booking.copyCode")}
                onPress={() =>
                  void vm.onCopy(entry.booking?.confirmationCode ?? "")
                }
                testID={travelTestIds.itinerary.dayItemCopy(
                  row.day.number,
                  row.items.indexOf(entry),
                )}
              />
            ) : null}
            {entry.booking?.attachmentCount ? (
              <AttachmentOpener
                bookingId={entry.booking.id}
                count={entry.booking.attachmentCount}
                testID={travelTestIds.detail.openAttachment(
                  row.items.indexOf(entry),
                )}
                tripId={trip.id}
              />
            ) : null}
            {entry.booking ? (
              <Button.Ghost
                inline
                label={t("travel.booking.openBooking")}
                onPress={() => vm.onOpenBooking(entry.booking?.id ?? "")}
              />
            ) : null}
            {entry.place?.visitedOn ? (
              <Badge label={t("travel.itinerary.visited")} tone="income" />
            ) : null}
            {entry.place && !entry.place.visitedOn && vm.canWrite ? (
              <Button.Secondary
                label={t("travel.itinerary.visit")}
                onPress={() => vm.onVisit(entry.place!.id, row.day.date)}
              />
            ) : null}
            {entry.place && !entry.place.visitedOn && !vm.canWrite ? (
              <Button.Ghost
                inline
                label={`${t("travel.itinerary.mapsShort")} ↗`}
                onPress={() => vm.onMaps(entry.item.placeId)}
              />
            ) : null}
          </View>
        ))
      )}
      <View style={styles.actions}>
        {row?.route ? (
          <Button.Secondary
            label={`${t("travel.itinerary.route")} ↗`}
            onPress={() => vm.onRoute(row.route!.url)}
            testID={ids.todayRoute}
          />
        ) : null}
        {vm.nextBooking ? (
          <Text.Caption
            testID={travelTestIds.detail.bookings.nextBooking}
            tone="secondary"
            value={t("travel.bookings.next", {
              event: t(
                `travel.booking.event.${
                  vm.nextBooking.booking
                    ? eventLabelOf(
                        vm.nextBooking.booking.kind,
                        vm.nextBooking.event,
                      )
                    : "START"
                }` as TranslationKeys,
              ),
              title: vm.nextBooking.booking?.title ?? "",
              when: [vm.nextBooking.date, vm.nextBooking.time]
                .filter(Boolean)
                .join(" "),
            })}
          />
        ) : null}
        {vm.tomorrowFirst ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.detail.itinerary.tomorrow", {
              name: vm.tomorrowFirst.name,
              time: vm.tomorrowFirst.startTime ?? "",
            }).trim()}
          />
        ) : null}
      </View>
      <Toast
        message={t("travel.booking.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
    </View>
  );
}

export default ItineraryToday;
