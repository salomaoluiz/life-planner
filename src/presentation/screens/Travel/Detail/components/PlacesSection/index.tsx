import { View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ErrorState,
  IconTile,
  Text,
  Touchable,
} from "@components";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { PlacePriority } from "@domain/entities/travel/TripPlaceEntities";
import { useTranslation } from "@presentation/i18n";
import { placeMeta, stars } from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";
import usePlacesSectionViewModel from "./usePlacesSectionViewModel";

const ids = travelTestIds.detail.places;
const PRIORITY_TONE = {
  [PlacePriority.MAYBE]: "neutral",
  [PlacePriority.MUST]: "expense",
  [PlacePriority.WANT]: "accent",
} as const;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 149 FR 14 ("Web · Detalhe da viagem: seção Lugares"): title, the counts line, "+ Place", "See all" and up to five
// places; read only has no add button.
function PlacesSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = usePlacesSectionViewModel(trip, canWrite);

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.places.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <View style={styles.empty} testID={ids.empty}>
          <Text.Body tone="secondary" value={t("travel.places.empty.detail")} />
          {vm.canWrite ? (
            <Button.Primary
              label={t("travel.places.addShort")}
              onPress={vm.onAdd}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.section}>
        {vm.rows.map(({ category, destination, place }, index) => (
          <Touchable
            accessibilityLabel={place.name}
            accessibilityRole="button"
            key={place.id}
            onPress={vm.onSeeAll}
            testID={ids.row(index)}
          >
            <View style={styles.row}>
              <IconTile
                color={category?.color}
                name={category?.icon ?? "map-marker"}
                size="sm"
              />
              <View style={styles.body}>
                <Text.BodyStrong numberOfLines={1} value={place.name} />
                <Text.Caption
                  tone="secondary"
                  value={placeMeta([destination, category?.name])}
                />
              </View>
              {place.visit ? (
                <Text.Caption
                  tone="income"
                  value={`✓ ${t("travel.places.visit")} ${stars(place.visit.rating)}`.trim()}
                />
              ) : (
                <Badge
                  label={t(`travel.places.priority.${place.priority}`)}
                  tone={PRIORITY_TONE[place.priority]}
                />
              )}
            </View>
          </Touchable>
        ))}
      </View>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.places.title")} />
            {vm.counts.total > 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.places.detailCounts", vm.counts)}
              />
            ) : null}
          </View>
          <View style={styles.actions}>
            {vm.canWrite ? (
              <Button.Secondary
                label={`+ ${t("travel.places.addShort")}`}
                onPress={vm.onAdd}
                testID={ids.add}
              />
            ) : null}
            <Button.Ghost
              inline
              label={`${t("travel.places.seeAll")} ›`}
              onPress={vm.onSeeAll}
              testID={ids.seeAll}
            />
          </View>
        </View>
        {renderBody()}
      </View>
    </Card>
  );
}

export default PlacesSection;
