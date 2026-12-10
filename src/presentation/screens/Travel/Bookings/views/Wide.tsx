import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Chip,
  EmptyState,
  ErrorState,
  Fab,
  Screen,
  StatTile,
  Text,
  Toast,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import { formatDay } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import BookingCard from "../components/BookingCard";
import { BookingsVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.bookings;

// Spec 151 FR 21 ("Web · Reservas da viagem", "Celular · Reservas"): the three tiles, the type and status filters, the
// "To book" block and the bookings by date. The phone shows the same list (filters wrap).
function Wide({ vm }: AdaptiveViewProps<BookingsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function brl(cents: number): string {
    return `${vm.totals.approx ? "≈ " : ""}${formatAmount(cents, vm.languageTag, "BRL")}`;
  }

  function renderTiles() {
    return (
      <View style={styles.tiles}>
        <StatTile
          label={t("travel.bookings.tile.total")}
          testID={ids.tileTotal}
          value={brl(vm.totals.totalBrl)}
        />
        <StatTile
          label={t("travel.bookings.tile.paid")}
          testID={ids.tilePaid}
          value={brl(vm.totals.paidBrl)}
        />
        <StatTile
          extra={{
            text: t("travel.bookings.tile.leftHint", {
              count: vm.totals.count,
              local: vm.totals.payAtProperty,
            }),
          }}
          label={t("travel.bookings.tile.left")}
          testID={ids.tileLeft}
          value={brl(vm.totals.leftToPayBrl)}
        />
      </View>
    );
  }

  function renderFilters() {
    return (
      <View style={styles.controls}>
        <View style={styles.chips}>
          <Chip
            label={t("travel.bookings.filter.all")}
            onPress={() => vm.onKind(undefined)}
            selected={!vm.kind}
            testID={ids.filterKind("ALL")}
          />
          {Object.values(BookingKind).map((kind) => (
            <Chip
              key={kind}
              label={t(`travel.booking.kind.${kind}` as TranslationKeys)}
              onPress={() => vm.onKind(kind)}
              selected={vm.kind === kind}
              testID={ids.filterKind(kind)}
            />
          ))}
        </View>
        <View style={styles.chips}>
          <Chip
            label={t("travel.bookings.filter.allStatus")}
            onPress={() => vm.onStatus(undefined)}
            selected={!vm.status}
            testID={ids.filterStatus("ALL")}
          />
          {Object.values(BookingStatus).map((status) => (
            <Chip
              key={status}
              label={t(`travel.booking.status.${status}` as TranslationKeys)}
              onPress={() => vm.onStatus(status)}
              selected={vm.status === status}
              testID={ids.filterStatus(status)}
            />
          ))}
        </View>
      </View>
    );
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.bookings.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card testID={ids.loading} />;
    }
    if (!vm.hasBookings) {
      return (
        <EmptyState
          actionLabel={vm.canWrite ? t("travel.bookings.add") : undefined}
          icon="bookmark"
          message={t("travel.bookings.empty.body")}
          onAction={vm.canWrite ? vm.onAdd : undefined}
          testID={ids.empty}
          title={t("travel.bookings.empty.title")}
        />
      );
    }

    return (
      <>
        {renderTiles()}
        {renderFilters()}
        {vm.showToBook ? (
          <View style={styles.group}>
            <Text.Overline value={t("travel.bookings.toBookBlock")} />
            {vm.toBook.map((booking, index) => (
              <BookingCard
                booking={booking}
                key={booking.id}
                languageTag={vm.languageTag}
                onPress={() => vm.onOpen(booking)}
                testID={ids.toBook(index)}
              />
            ))}
          </View>
        ) : null}
        {vm.groups.length === 0 && !vm.showToBook ? (
          <EmptyState
            icon="bookmark"
            message=""
            title={t("travel.bookings.noMatch")}
          />
        ) : null}
        {vm.groups.map((group) => (
          <View key={group.date} style={styles.group}>
            <Text.Overline
              value={
                group.number
                  ? t("travel.bookings.day", {
                      date: formatDay(group.date, vm.languageTag, vm.today),
                      number: group.number,
                    })
                  : formatDay(group.date, vm.languageTag, vm.today)
              }
            />
            {group.items.map(({ booking, index }) => (
              <BookingCard
                attachmentsTestID={ids.cardAttachments(vm.offset + index)}
                booking={booking}
                copyTestID={ids.cardCopy(vm.offset + index)}
                key={booking.id}
                languageTag={vm.languageTag}
                onCopy={() => void vm.onCopy(booking)}
                onPress={() => vm.onOpen(booking)}
                testID={ids.card(vm.offset + index)}
              />
            ))}
          </View>
        ))}
      </>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              <>
                <Button.Secondary
                  label={t("travel.calendar.button")}
                  onPress={vm.onCalendar}
                  testID={ids.calendar}
                />
                {vm.canWrite && !compact ? (
                  <Button.Primary
                    label={t("travel.bookings.add")}
                    onPress={vm.onAdd}
                    testID={ids.add}
                  />
                ) : null}
              </>
            }
            section="trips"
            subtitle={t("travel.bookings.count", {
              count: vm.totals.count,
              toBook: vm.totals.toBook,
            })}
            title={`${vm.trip?.name ?? ""} · ${t("travel.bookings.title")}`}
          />
          <Button.Ghost
            inline
            label={t("travel.detail.back")}
            onPress={vm.onBack}
          />
          {vm.calendarReadAgo ? (
            <Text.Caption
              testID={ids.calendarRead}
              tone="income"
              value={t("travel.calendar.readAgo", { ago: vm.calendarReadAgo })}
            />
          ) : null}
          {renderBody()}
        </View>
      </Screen>
      {vm.canWrite && compact && vm.hasBookings ? (
        <Fab
          label={t("travel.bookings.add")}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      ) : null}
      <Toast
        message={t("travel.booking.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
    </>
  );
}

export default Wide;
