import { router } from "expo-router";
import { View } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Button, Card, Text } from "@components";
import { TripClosing } from "@domain/entities/travel/TripClosingEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { localToday } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

interface Props {
  trip: Trip;
}

// Spec 163 FR 2: right below the header while the closing exists: "N items left" with "Open closing", then the line
// "Closed on <date>" once nothing is left.
function ClosingSection({ trip }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const today = localToday();
  const query = useQuery<TripClosing>({
    cacheKey: travelKeys.closing(trip.id),
    enabled: trip.closingAvailable,
    fetch: async () =>
      useCases.getClosingUseCase.execute({ id: trip.id, today }),
  });
  const closing = query.data;

  if (!trip.closingAvailable || !closing) {
    return null;
  }

  function open() {
    router.push(`/travel/trip/${trip.id}/closing` as never);
  }

  if (closing.pendingTotal === 0 && closing.closedAt) {
    return (
      <Card testID={travelTestIds.closing.section}>
        <View style={styles.row}>
          <Text.BodyStrong
            testID={travelTestIds.closing.closedOn}
            value={t("travel.closing.closedOn", {
              date: closing.closedAt
                .slice(0, 10)
                .split("-")
                .reverse()
                .join("/"),
            })}
          />
          <Button.Ghost
            inline
            label={t("travel.closing.sectionOpen")}
            onPress={open}
          />
        </View>
      </Card>
    );
  }

  return (
    <Card testID={travelTestIds.closing.section}>
      <View style={styles.row}>
        <View>
          <Text.Heading value={t("travel.closing.section")} />
          <Text.Caption
            tone="warning"
            value={t(
              pluralKey("travel.closing.sectionLeft", closing.pendingTotal),
              { count: closing.pendingTotal },
            )}
          />
        </View>
        <Button.Primary
          label={t("travel.closing.sectionOpen")}
          onPress={open}
          testID={travelTestIds.closing.sectionOpen}
        />
      </View>
    </Card>
  );
}

export default ClosingSection;
