import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  IconTile,
  Screen,
  SearchField,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import {
  RATING_CHOICES,
  stars,
  startIndexes,
} from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { VisitedPlacesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.visited;

// Spec 149 FR 19, 20 ("Web · Lugares visitados", "Celular · Lugares visitados"): by country, then destination; a
// row opens the place in its trip.
function Wide({ vm }: AdaptiveViewProps<VisitedPlacesVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderFilters() {
    const selected = vm.categories.find((item) => item.key === vm.categoryKey);

    return (
      <View style={styles.filters}>
        <ActionMenu
          anchor={
            <Chip
              label={t("travel.places.filter.category", {
                value: selected?.category.name ?? t("travel.places.filter.all"),
              })}
              onPress={() => vm.onMenu("category")}
              selected={!!vm.categoryKey}
              testID={ids.filterCategory}
            />
          }
          closeLabel={t("common.actions.close")}
          items={[
            {
              key: "all",
              label: t("travel.visited.categoryAll"),
              onPress: () => vm.onCategory(""),
              selected: !vm.categoryKey,
              testID: `${ids.filterCategory}.all`,
            },
            ...vm.categories.map((item) => ({
              key: item.key,
              label: item.category.name,
              onPress: () => vm.onCategory(item.key),
              selected: vm.categoryKey === item.key,
              testID: `${ids.filterCategory}.${item.key}`,
            })),
          ]}
          onClose={() => vm.onMenu(undefined)}
          title={t("travel.places.filter.categoryTitle")}
          visible={vm.menu === "category"}
        />
        <ActionMenu
          anchor={
            <Chip
              label={
                vm.minRating
                  ? t("travel.visited.minRating", { count: vm.minRating })
                  : t("travel.visited.anyRating")
              }
              onPress={() => vm.onMenu("rating")}
              selected={!!vm.minRating}
              testID={ids.filterRating}
            />
          }
          closeLabel={t("common.actions.close")}
          items={RATING_CHOICES.map((value) => ({
            key: String(value),
            label: value
              ? t("travel.visited.minRating", { count: value })
              : t("travel.visited.anyRating"),
            onPress: () => vm.onRating(value),
            selected: vm.minRating === value,
            testID: `${ids.filterRating}.${value}`,
          }))}
          onClose={() => vm.onMenu(undefined)}
          title={t("travel.visited.rating")}
          visible={vm.menu === "rating"}
        />
        <Chip
          label={t("travel.visited.onlyRecommended")}
          onPress={vm.onRecommendedToggle}
          selected={vm.recommended}
          testID={ids.filterRecommended}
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
    if (vm.groups.length === 0) {
      return (
        <EmptyState
          icon="map-marker-check"
          message={vm.hasFilters ? "" : t("travel.visited.empty")}
          testID={ids.empty}
          title={t("travel.visited.section")}
        />
      );
    }

    const countryStarts = startIndexes(
      vm.groups.map((country) => country.destinations.length),
    );
    const rowStarts = startIndexes(
      vm.groups.flatMap((country) =>
        country.destinations.map((destination) => destination.places.length),
      ),
    );

    return (
      <>
        {vm.groups.map((country, countryIndex) => (
          <View key={country.country} style={styles.group}>
            <Text.Heading value={vm.countryLabel(country.country)} />
            {country.destinations.map((destination, destinationIndex) => (
              <View key={destination.key} style={styles.group}>
                <Text.Overline
                  value={destination.name || t("travel.visited.noCity")}
                />
                {destination.places.map((place, placeIndex) => {
                  const category = place.categoryId
                    ? vm.categoryOf.get(place.categoryId)
                    : undefined;
                  const position =
                    rowStarts[countryStarts[countryIndex] + destinationIndex] +
                    placeIndex;

                  return (
                    <Card
                      accessibilityLabel={place.name}
                      key={place.id}
                      onPress={() => vm.onOpen(place)}
                      testID={ids.row(position)}
                    >
                      <View style={styles.rowHead}>
                        <IconTile
                          color={category?.color}
                          name={category?.icon ?? "map-marker"}
                          size="md"
                        />
                        <View style={styles.rowBody}>
                          <Text.BodyStrong value={place.name} />
                          <Text.Caption
                            tone="secondary"
                            value={t("travel.visited.tripLine", {
                              date: place.visit.visitedOn,
                              trip: place.tripName,
                            })}
                          />
                          {place.notes ? (
                            <Text.Caption
                              numberOfLines={3}
                              value={place.notes}
                            />
                          ) : null}
                        </View>
                        {place.visit.rating ? (
                          <Text.Caption value={stars(place.visit.rating)} />
                        ) : null}
                        {place.visit.recommend === undefined ? null : (
                          <Badge
                            label={t(
                              place.visit.recommend
                                ? "travel.visited.recommendBadge"
                                : "travel.visited.notRecommendBadge",
                            )}
                            tone={place.visit.recommend ? "income" : "expense"}
                          />
                        )}
                      </View>
                    </Card>
                  );
                })}
              </View>
            ))}
          </View>
        ))}
        {vm.hasMore ? (
          <Button.Ghost
            inline
            label={t("travel.visited.loadMore")}
            onPress={vm.onLoadMore}
            testID={ids.loadMore}
          />
        ) : null}
      </>
    );
  }

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.screen}>
        <SectionHeader
          section="visitedPlaces"
          subtitle={t("travel.visited.subtitle", {
            count: vm.total,
            trips: vm.trips,
          })}
        />
        {renderFilters()}
        <SearchField
          clearLabel={t("travel.places.searchClear")}
          onChangeText={vm.onQuery}
          placeholder={t("travel.visited.search")}
          testID={ids.search}
          value={vm.q}
        />
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
