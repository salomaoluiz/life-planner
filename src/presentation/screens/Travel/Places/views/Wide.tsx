import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Callout,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Fab,
  IconButton,
  IconTile,
  Screen,
  SearchField,
  SegmentedControl,
  Text,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  PlacePriority,
  TripPlace,
} from "@domain/entities/travel/TripPlaceEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import {
  categoryOf,
  placeMeta,
  stars,
  startIndexes,
} from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { PlacesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.places;
const PRIORITIES = [
  PlacePriority.MUST,
  PlacePriority.WANT,
  PlacePriority.MAYBE,
] as const;
const PRIORITY_TONE = {
  [PlacePriority.MAYBE]: "neutral",
  [PlacePriority.MUST]: "expense",
  [PlacePriority.WANT]: "accent",
} as const;

// Spec 149 FR 15 to 18 ("Web · Lugares da viagem", "Celular · Lugares da viagem"): the estimate banner, the tabs, the
// filters and the search above the places grouped by destination; cards in two columns on wide screens.
function Wide({ vm }: AdaptiveViewProps<PlacesVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function money(cents: number, currency = "BRL"): string {
    return formatAmount(cents, vm.languageTag, toCurrencyCode(currency));
  }

  function renderEstimate() {
    if (!vm.estimate) {
      return null;
    }

    const text = t(
      vm.estimate.stillToVisit
        ? "travel.places.estimateStill"
        : "travel.places.estimate",
      { amount: money(vm.estimate.brl) },
    );
    const missing = vm.estimate.missing
      .map((item) =>
        t("travel.places.estimateMissing", {
          amount: money(item.amount, item.currency),
        }),
      )
      .join(" ");

    return (
      <Callout testID={ids.estimate} tone="accent">
        <Text.BodyStrong value={missing ? `${text} ${missing}` : text} />
        <Text.Caption
          tone="secondary"
          value={t("travel.places.estimateHint")}
        />
      </Callout>
    );
  }

  function renderCard(place: TripPlace, index: number) {
    const category = categoryOf(place, vm.categories);
    const meta = placeMeta([
      category?.name,
      place.cost
        ? t("travel.places.perPerson", {
            amount: money(place.cost.amount, place.cost.currency),
          })
        : undefined,
      place.openingHours,
    ]);
    function recommendText(recommend?: boolean): string | undefined {
      if (recommend === undefined) {
        return undefined;
      }

      return t(
        recommend ? "travel.places.recommend" : "travel.places.notRecommend",
      );
    }

    const visitedLine = place.visit
      ? [
          t("travel.places.visitedLine", { date: place.visit.visitedOn }),
          stars(place.visit.rating),
          recommendText(place.visit.recommend),
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined;

    return (
      <View key={place.id} style={styles.item}>
        <Card
          accessibilityLabel={place.name}
          onPress={vm.canWrite ? () => vm.onEdit(place) : undefined}
          testID={ids.card(index)}
        >
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <IconTile
                color={category?.color}
                name={category?.icon ?? "map-marker"}
                size="md"
              />
              <View style={styles.cardTitle}>
                <Text.BodyStrong numberOfLines={2} value={place.name} />
                {meta ? <Text.Caption tone="secondary" value={meta} /> : null}
              </View>
              <Badge
                label={t(`travel.places.priority.${place.priority}`)}
                tone={PRIORITY_TONE[place.priority]}
              />
              {vm.canWrite ? (
                <ActionMenu
                  anchor={
                    <IconButton
                      accessibilityLabel={t("travel.places.menu.open")}
                      name="dots-vertical"
                      onPress={() => vm.onRowMenu(place.id)}
                      testID={ids.cardMenu(index)}
                    />
                  }
                  closeLabel={t("common.actions.close")}
                  items={[
                    {
                      key: "schedule",
                      label: t("travel.places.menuSchedule"),
                      onPress: () => vm.onSchedule(place),
                      testID: ids.cardSchedule(index),
                    },
                    {
                      key: "edit",
                      label: t("travel.places.menu.edit"),
                      onPress: () => vm.onEdit(place),
                      testID: `${ids.cardMenu(index)}.edit`,
                    },
                    {
                      destructive: true,
                      key: "delete",
                      label: t("travel.places.menu.delete"),
                      onPress: () => vm.onDeleteRequest(place),
                      testID: `${ids.cardMenu(index)}.delete`,
                    },
                  ]}
                  onClose={() => vm.onRowMenu(undefined)}
                  title={place.name}
                  visible={vm.rowMenu === place.id}
                />
              ) : null}
            </View>
            {vm.scheduleLine(place) ? (
              <Text.Caption
                tone="secondary"
                value={t(
                  `travel.places.${vm.scheduleLine(place)!.key}` as TranslationKeys,
                  vm.scheduleLine(place)!.params,
                )}
              />
            ) : null}
            {visitedLine ? (
              <Text.Caption
                tone={place.visit?.recommend === false ? "expense" : "income"}
                value={`✓ ${visitedLine}`}
              />
            ) : null}
            <View style={styles.actions}>
              <Button.Ghost
                inline
                label={`${t("travel.places.openMaps")} ↗`}
                onPress={() => vm.onOpenMaps(place)}
                testID={ids.cardMaps(index)}
              />
              {vm.canWrite && !place.visit ? (
                <Button.Secondary
                  label={`✓ ${t("travel.places.visit")}`}
                  onPress={() => vm.onVisit(place)}
                  testID={ids.cardVisit(index)}
                />
              ) : null}
              {vm.canWrite && place.visit ? (
                <Button.Ghost
                  inline
                  label={t("travel.places.undo")}
                  onPress={() => vm.onUndo(place)}
                  testID={ids.cardUndo(index)}
                />
              ) : null}
            </View>
          </View>
        </Card>
      </View>
    );
  }

  function renderFilters() {
    const category = vm.categories.find((item) => item.id === vm.categoryId);

    return (
      <View style={styles.filters}>
        <ActionMenu
          anchor={
            <Chip
              label={t("travel.places.filter.category", {
                value: category?.name ?? t("travel.places.filter.all"),
              })}
              onPress={() => vm.onMenu("category")}
              selected={!!vm.categoryId}
              testID={ids.filterCategory}
            />
          }
          closeLabel={t("common.actions.close")}
          items={[
            {
              key: "all",
              label: t("travel.places.filter.all"),
              onPress: () => vm.onCategory(undefined),
              selected: !vm.categoryId,
              testID: `${ids.filterCategory}.all`,
            },
            ...vm.categories.map((item) => ({
              key: item.id,
              label: item.name,
              onPress: () => vm.onCategory(item.id),
              selected: vm.categoryId === item.id,
              testID: `${ids.filterCategory}.${item.id}`,
            })),
          ]}
          onClose={() => vm.onMenu(undefined)}
          title={t("travel.places.filter.categoryTitle")}
          visible={vm.menu === "category"}
        />
        <ActionMenu
          anchor={
            <Chip
              label={t("travel.places.filter.priority", {
                value: vm.priority
                  ? t(`travel.places.priority.${vm.priority}`)
                  : t("travel.places.filter.all"),
              })}
              onPress={() => vm.onMenu("priority")}
              selected={!!vm.priority}
              testID={ids.filterPriority}
            />
          }
          closeLabel={t("common.actions.close")}
          items={[
            {
              key: "all",
              label: t("travel.places.filter.all"),
              onPress: () => vm.onPriority(undefined),
              selected: !vm.priority,
              testID: `${ids.filterPriority}.all`,
            },
            ...PRIORITIES.map((item) => ({
              key: item,
              label: t(`travel.places.priority.${item}`),
              onPress: () => vm.onPriority(item),
              selected: vm.priority === item,
              testID: `${ids.filterPriority}.${item}`,
            })),
          ]}
          onClose={() => vm.onMenu(undefined)}
          title={t("travel.places.filter.priorityTitle")}
          visible={vm.menu === "priority"}
        />
      </View>
    );
  }

  function renderControls() {
    return (
      <View style={styles.controls}>
        <SegmentedControl
          accessibilityLabel={t("travel.places.title")}
          onChange={vm.onTab}
          options={[
            {
              label: t("travel.places.tab.all", { count: vm.counts.total }),
              value: "all",
            },
            {
              label: t("travel.places.tab.todo", { count: vm.todoCount }),
              value: "todo",
            },
            {
              label: t("travel.places.tab.visited", { count: vm.doneCount }),
              value: "done",
            },
          ]}
          testID={ids.tab}
          value={vm.tab}
        />
        {renderFilters()}
        <SearchField
          clearLabel={t("travel.places.searchClear")}
          onChangeText={vm.onQuery}
          placeholder={t("travel.places.search")}
          testID={ids.search}
          value={vm.q}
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
          retryLabel={t("travel.places.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (!vm.hasPlaces) {
      return (
        <EmptyState
          actionLabel={vm.canWrite ? t("travel.places.add") : undefined}
          icon="map-marker"
          message={t("travel.places.empty.body")}
          onAction={vm.canWrite ? vm.onAdd : undefined}
          testID={ids.empty}
          title={t("travel.places.empty.title")}
        />
      );
    }

    const starts = startIndexes(vm.groups.map((group) => group.places.length));

    return (
      <>
        {renderEstimate()}
        {renderControls()}
        {vm.visibleCount === 0 ? (
          <EmptyState
            icon="map-marker"
            message=""
            testID={ids.empty}
            title={t(
              vm.tab === "done"
                ? "travel.places.empty.visited"
                : "travel.places.empty.todo",
            )}
          />
        ) : (
          vm.groups.map((group, groupIndex) => (
            <View key={group.key} style={styles.group}>
              <Text.Overline
                value={group.title ?? t("travel.places.noDestination")}
              />
              <View style={styles.grid}>
                {group.places.map((place, placeIndex) =>
                  renderCard(place, starts[groupIndex] + placeIndex),
                )}
              </View>
            </View>
          ))
        )}
      </>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              vm.canWrite && !compact ? (
                <Button.Primary
                  label={t("travel.places.add")}
                  onPress={vm.onAdd}
                  testID={ids.add}
                />
              ) : undefined
            }
            section="trips"
            subtitle={t("travel.places.counts", {
              must: vm.counts.must,
              total: vm.counts.total,
              visited: vm.counts.visited,
            })}
            title={`${vm.trip?.name ?? ""} · ${t("travel.places.title")}`}
          />
          <Button.Ghost
            inline
            label={t("travel.places.back")}
            onPress={vm.onBack}
          />
          {renderBody()}
        </View>
      </Screen>
      {vm.canWrite && compact && vm.hasPlaces ? (
        <Fab
          label={t("travel.places.add")}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      ) : null}
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.places.delete.action")}
        loading={vm.isRemoving}
        message={t("travel.places.delete.confirm", {
          name: vm.pendingDelete?.name ?? "",
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={travelTestIds.placeForm.deleteConfirm}
        title={t("travel.places.delete.title")}
        visible={!!vm.pendingDelete}
      />
    </>
  );
}

export default Wide;
