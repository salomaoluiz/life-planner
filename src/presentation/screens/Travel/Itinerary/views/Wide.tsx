import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  IconTile,
  Screen,
  Text,
  Toast,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import {
  ItineraryItem,
  ItineraryPlace,
} from "@domain/entities/travel/TripItineraryEntities";
import { PlaceCategoryLookup } from "@domain/entities/travel/TripPlaceEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import WeatherDayChip from "@screens/Travel/components/WeatherDayChip";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import {
  bookingIcons,
  eventLabelOf,
} from "@screens/Travel/models/bookingModel";
import { timeLabel } from "@screens/Travel/models/itineraryModel";
import { placeMeta } from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { ItineraryVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.itinerary;

type Row = ItineraryVM["rows"][number];

// Spec 150 FR 9 to 21 ("Web · Roteiro", "Celular · Roteiro"): days as cards in a column with "To schedule" on the
// right (web and tablet); a strip of days with one day at a time and "To schedule" as the last tab (phone).
function Wide({ vm }: AdaptiveViewProps<ItineraryVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function itemMeta(
    item: ItineraryItem,
    place?: ItineraryPlace,
    category?: PlaceCategoryLookup,
  ): string {
    if (!place) {
      return item.notes ?? t("travel.itinerary.freeItem");
    }

    return placeMeta([
      category?.name,
      t(`travel.places.priority.${place.priority}`),
      place.openingHours,
    ]);
  }

  // Spec 151 FR 17, 18: a booking item shows the type icon, "Check-in · title", "Booking · code" (+ Left to pay) and
  // "Copy code"; it can only be reordered ("Move up / down") or opened ("Open booking").
  function renderBookingItem(row: Row, index: number) {
    const entry = row.items[index];
    const { booking, item } = entry;
    const number = row.day.number;
    const last = index === row.items.length - 1;

    if (!booking || !item.event) {
      return null;
    }

    return (
      <Card key={item.id} testID={ids.dayItem(number, index)}>
        <View style={styles.itemRow}>
          <View style={styles.itemTime}>
            <Text.BodyStrong value={timeLabel(item)} />
          </View>
          <IconTile name={bookingIcons[booking.kind]} size="md" />
          <View style={styles.itemBody}>
            <Text.BodyStrong
              numberOfLines={2}
              value={`${t(
                `travel.booking.event.${eventLabelOf(booking.kind, item.event)}` as TranslationKeys,
              )} · ${booking.title}`}
            />
            <Text.Caption
              tone="secondary"
              value={[
                booking.confirmationCode
                  ? `${t("travel.bookings.title")} · ${booking.confirmationCode}`
                  : t("travel.bookings.title"),
                booking.status === "TO_BOOK"
                  ? t("travel.booking.status.TO_BOOK")
                  : undefined,
                booking.leftToPay
                  ? t("travel.booking.left", {
                      amount: formatAmount(
                        booking.leftToPay,
                        vm.languageTag,
                        "BRL",
                      ),
                    })
                  : undefined,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </View>
          {booking.confirmationCode ? (
            <Button.Secondary
              label={t("travel.booking.copyCode")}
              onPress={() => void vm.onCopy(booking.confirmationCode ?? "")}
              testID={ids.dayItemCopy(number, index)}
            />
          ) : null}
          {vm.canWrite ? (
            <ActionMenu
              anchor={
                <IconButton
                  accessibilityLabel={t("travel.itinerary.menu.open")}
                  name="dots-vertical"
                  onPress={() => vm.onMenu(item.id)}
                  testID={ids.dayItemMenu(number, index)}
                />
              }
              closeLabel={t("common.actions.close")}
              items={[
                {
                  key: "open",
                  label: t("travel.booking.openBooking"),
                  onPress: () => vm.onOpenBooking(booking.id),
                  testID: `${ids.dayItemMenu(number, index)}.open`,
                },
                ...(index > 0
                  ? [
                      {
                        key: "up",
                        label: t("travel.itinerary.menu.moveUp"),
                        onPress: () => vm.onMoveUp(row.day, item),
                        testID: `${ids.dayItemMenu(number, index)}.up`,
                      },
                    ]
                  : []),
                ...(last
                  ? []
                  : [
                      {
                        key: "down",
                        label: t("travel.itinerary.menu.moveDown"),
                        onPress: () => vm.onMoveDown(row.day, item),
                        testID: `${ids.dayItemMenu(number, index)}.down`,
                      },
                    ]),
              ]}
              onClose={() => vm.onMenu(undefined)}
              title={booking.title}
              visible={vm.menu === item.id}
            />
          ) : (
            <Button.Ghost
              inline
              label={t("travel.booking.openBooking")}
              onPress={() => vm.onOpenBooking(booking.id)}
            />
          )}
        </View>
      </Card>
    );
  }

  function renderItem(row: Row, index: number) {
    const entry = row.items[index];
    const { item, place } = entry;
    const number = row.day.number;
    const visited = !!place?.visitedOn;
    const last = index === row.items.length - 1;
    const booking = entry.booking;

    if (booking && item.event) {
      return renderBookingItem(row, index);
    }

    return (
      <Card key={item.id} testID={ids.dayItem(number, index)}>
        <View style={styles.itemRow}>
          <View style={styles.itemTime}>
            <Text.BodyStrong value={timeLabel(item)} />
          </View>
          <IconTile
            color={entry.category?.color}
            name={
              entry.isPlace ? (entry.category?.icon ?? "map-marker") : "text"
            }
            size="md"
          />
          <View style={styles.itemBody}>
            <Text.BodyStrong
              numberOfLines={2}
              value={place?.name ?? item.title ?? ""}
            />
            <Text.Caption
              tone="secondary"
              value={itemMeta(item, place, entry.category)}
            />
          </View>
          {entry.isPlace && visited ? (
            <Badge label={t("travel.itinerary.visited")} tone="income" />
          ) : null}
          {entry.isPlace && !visited && vm.canWrite ? (
            <Button.Secondary
              label={t("travel.itinerary.visit")}
              onPress={() => vm.onVisit(item, row.day)}
              testID={ids.dayItemVisit(number, index)}
            />
          ) : null}
          {vm.canWrite ? (
            <View style={styles.itemActions}>
              {compact ? null : (
                <IconButton
                  accessibilityLabel={t("travel.itinerary.take")}
                  name="close"
                  onPress={() => vm.onRemove(item)}
                  testID={ids.dayItemRemove(number, index)}
                />
              )}
              <ActionMenu
                anchor={
                  <IconButton
                    accessibilityLabel={t("travel.itinerary.menu.open")}
                    name="dots-vertical"
                    onPress={() => vm.onMenu(item.id)}
                    testID={ids.dayItemMenu(number, index)}
                  />
                }
                closeLabel={t("common.actions.close")}
                items={[
                  ...(index > 0
                    ? [
                        {
                          key: "up",
                          label: t("travel.itinerary.menu.moveUp"),
                          onPress: () => vm.onMoveUp(row.day, item),
                          testID: `${ids.dayItemMenu(number, index)}.up`,
                        },
                      ]
                    : []),
                  ...(last
                    ? []
                    : [
                        {
                          key: "down",
                          label: t("travel.itinerary.menu.moveDown"),
                          onPress: () => vm.onMoveDown(row.day, item),
                          testID: `${ids.dayItemMenu(number, index)}.down`,
                        },
                      ]),
                  {
                    key: "move",
                    label: t("travel.itinerary.menu.moveDay"),
                    onPress: () => vm.onMoveDay(item),
                    testID: `${ids.dayItemMenu(number, index)}.move`,
                  },
                  {
                    key: "edit",
                    label: t("travel.itinerary.menu.edit"),
                    onPress: () => vm.onEdit(item),
                    testID: `${ids.dayItemMenu(number, index)}.edit`,
                  },
                  ...(place
                    ? [
                        {
                          key: "maps",
                          label: t("travel.itinerary.menu.maps"),
                          onPress: () => vm.onMaps(place),
                          testID: `${ids.dayItemMenu(number, index)}.maps`,
                        },
                      ]
                    : []),
                  {
                    key: "take",
                    label: t("travel.itinerary.take"),
                    onPress: () => vm.onRemove(item),
                    testID: `${ids.dayItemMenu(number, index)}.take`,
                  },
                ]}
                onClose={() => vm.onMenu(undefined)}
                title={place?.name ?? item.title ?? ""}
                visible={vm.menu === item.id}
              />
            </View>
          ) : null}
        </View>
      </Card>
    );
  }

  function renderDay(row: Row) {
    const number = row.day.number;
    const count =
      row.items.length > 0
        ? t("travel.itinerary.dayCount", { count: row.items.length })
        : t("travel.itinerary.dayCountNone");
    const sub = [row.day.title, count].filter(Boolean).join(" · ");

    return (
      <View key={row.day.date} style={styles.day} testID={ids.day(number)}>
        <View style={styles.dayHead}>
          <View style={styles.dayBadge}>
            <Text.Overline value={t("travel.itinerary.dayBadge")} />
            <Text.Heading value={String(number)} />
          </View>
          <View style={styles.dayTitle}>
            <Text.BodyStrong
              value={row.city ? `${row.heading} · ${row.city}` : row.heading}
            />
            <Text.Caption tone="secondary" value={sub} />
          </View>
          {vm.trip ? (
            <WeatherDayChip date={row.day.date} tripId={vm.trip.id} />
          ) : null}
          {row.isToday ? (
            <Badge label={t("travel.itinerary.today")} tone="accent" />
          ) : null}
          {row.route ? (
            <Button.Secondary
              label={`${t("travel.itinerary.route")} ↗`}
              onPress={() => vm.onRoute(row.route!.url, row.route!.truncated)}
              testID={ids.dayRoute(number)}
            />
          ) : null}
          {vm.canWrite ? (
            <>
              <Button.Secondary
                label={t("travel.itinerary.editDay")}
                onPress={() => vm.onEditDay(row.day.date)}
                testID={ids.dayEdit(number)}
              />
              <Button.Ghost
                inline
                label={`+ ${t("travel.itinerary.add")}`}
                onPress={() => vm.onAddItem(row.day.date)}
                testID={ids.dayAdd(number)}
              />
            </>
          ) : null}
        </View>
        {row.items.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.itinerary.freeDay")}
          />
        ) : (
          row.items.map((_, index) => renderItem(row, index))
        )}
      </View>
    );
  }

  function renderTargets() {
    return (
      <View style={styles.targets}>
        {vm.rows.map((row) => (
          <Chip
            key={row.day.date}
            label={t("travel.itinerary.day", { number: row.day.number })}
            onPress={() => vm.onTarget(row.day.date)}
            selected={vm.effectiveTarget === row.day.date}
            testID={ids.todoTarget(row.day.number)}
          />
        ))}
      </View>
    );
  }

  function renderToSchedule() {
    let index = 0;

    return (
      <View style={styles.aside} testID={ids.todo}>
        <Card>
          <View style={styles.group}>
            <Text.Heading value={t("travel.itinerary.toSchedule")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.itinerary.toScheduleCount", {
                count: vm.counts.toSchedule,
              })}
            />
            {compact ? null : (
              <>
                <Text.Caption
                  tone="secondary"
                  value={t("travel.itinerary.scheduleOn")}
                />
                {renderTargets()}
              </>
            )}
            {vm.groups.length === 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.itinerary.toScheduleEmpty")}
              />
            ) : null}
            {vm.groups.map((group) => (
              <View key={group.key} style={styles.group}>
                <Text.Overline
                  value={group.title ?? t("travel.places.noDestination")}
                />
                {group.places.map((place) => {
                  const current = index;

                  index += 1;

                  return (
                    <View key={place.id} style={styles.todoRow}>
                      <View style={styles.itemBody}>
                        <Text.BodyStrong value={place.name} />
                        <Text.Caption
                          tone="secondary"
                          value={t(`travel.places.priority.${place.priority}`)}
                        />
                      </View>
                      {vm.canWrite ? (
                        <Button.Primary
                          label={t("travel.itinerary.schedule")}
                          onPress={() =>
                            compact
                              ? vm.onScheduleOn(place)
                              : vm.onSchedule(place)
                          }
                          testID={ids.todoPlaceSchedule(current)}
                        />
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ))}
            {vm.outside.length > 0 ? (
              <View style={styles.group}>
                <Text.Overline value={t("travel.itinerary.outside")} />
                {vm.outside.flatMap((group) =>
                  group.items.map(({ item, place }, position) => (
                    <View key={item.id} style={styles.todoRow}>
                      <View style={styles.itemBody}>
                        <Text.BodyStrong
                          value={place?.name ?? item.title ?? ""}
                        />
                        <Text.Caption
                          tone="secondary"
                          value={t("travel.itinerary.outsideWas", {
                            date: group.heading,
                          })}
                        />
                      </View>
                      {vm.canWrite ? (
                        <Button.Secondary
                          label={t("travel.itinerary.menu.moveDay")}
                          onPress={() => vm.onMoveDay(item)}
                          testID={ids.outsideItem(position)}
                        />
                      ) : null}
                    </View>
                  )),
                )}
              </View>
            ) : null}
          </View>
        </Card>
      </View>
    );
  }

  function renderStrip() {
    return (
      <View accessibilityRole="tablist" style={styles.strip}>
        {vm.rows.map((row) => (
          <Chip
            key={row.day.date}
            label={`${row.isToday ? t("travel.itinerary.today") : row.weekday.toUpperCase()} ${row.day.number}`}
            onPress={() => vm.onTab(row.day.date)}
            selected={vm.tabKey === row.day.date}
            testID={ids.dayTab(row.day.number)}
          />
        ))}
        <Chip
          label={`${t("travel.itinerary.toScheduleShort")} ${vm.counts.toSchedule + vm.counts.outside}`}
          onPress={() => vm.onTab("todo")}
          selected={vm.tabKey === "todo"}
          testID={ids.todo}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.itinerary.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={
            vm.canWrite ? t("travel.itinerary.empty.action") : undefined
          }
          icon="map-marker-path"
          message={t("travel.itinerary.empty.body")}
          onAction={vm.canWrite ? vm.onAddPlaces : undefined}
          testID={ids.empty}
          title={t("travel.itinerary.empty.title")}
        />
      );
    }
    if (compact) {
      const row = vm.rows.find((entry) => entry.day.date === vm.tabKey);

      return (
        <>
          {renderStrip()}
          {row ? renderDay(row) : renderToSchedule()}
        </>
      );
    }

    return (
      <View style={styles.body}>
        <View style={styles.column}>{vm.rows.map(renderDay)}</View>
        {renderToSchedule()}
      </View>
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
                  label={t("travel.itinerary.places")}
                  onPress={vm.onPlaces}
                />
                {vm.canWrite ? (
                  <Button.Primary
                    label={`+ ${t("travel.itinerary.add")}`}
                    onPress={() => vm.onAddItem()}
                    testID={ids.add}
                  />
                ) : null}
              </>
            }
            section="trips"
            subtitle={t("travel.itinerary.planned", {
              days: vm.counts.days,
              planned: vm.counts.planned,
            })}
            title={`${vm.trip?.name ?? ""} · ${t("travel.itinerary.title")}`}
          />
          <Button.Ghost
            inline
            label={t("travel.itinerary.back")}
            onPress={vm.onBack}
          />
          {vm.trip?.readOnly ? (
            <Callout tone="neutral">
              <Text.Body value={t("travel.itinerary.readOnly")} />
            </Callout>
          ) : null}
          {vm.routeCut ? (
            <Callout tone="neutral">
              <Text.Body value={t("travel.itinerary.routeCut")} />
            </Callout>
          ) : null}
          {renderBody()}
          {compact ? null : (
            <Text.Caption tone="secondary" value={t("travel.itinerary.hint")} />
          )}
        </View>
      </Screen>
      <Toast
        message={t("travel.booking.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
    </>
  );
}

export default Wide;
