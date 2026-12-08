import { View } from "react-native";

import { Button, Card, ErrorState, Text } from "@components";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import { useItinerarySummaryViewModel } from "@screens/Travel/Detail/hooks";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.detail.itinerary;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 150 FR 20 ("Web · Detalhe em andamento: seção Roteiro"): the counts line, "+ Item", "See itinerary" and two day
// cards (the first two days while planning, today and the next day in progress, none once done). Read only has no add.
function ItinerarySection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useItinerarySummaryViewModel(trip, canWrite);

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.itinerary.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.days}>
        {vm.days.map((row) => (
          <View key={row.day.date} style={styles.tile}>
            <Text.BodyStrong
              value={
                row.city
                  ? `${t("travel.itinerary.day", { number: row.day.number })} · ${row.heading} · ${row.city}`
                  : `${t("travel.itinerary.day", { number: row.day.number })} · ${row.heading}`
              }
            />
            <Text.Caption
              tone="secondary"
              value={
                row.items.length > 0
                  ? row.items
                      .map((entry) =>
                        entry.time === "—"
                          ? entry.name
                          : `${entry.time} ${entry.name}`,
                      )
                      .join(" · ")
                  : t("travel.itinerary.freeDay")
              }
            />
          </View>
        ))}
      </View>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.itinerary.title")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.detail.itinerary.counts", {
                days: vm.counts.days,
                planned: vm.counts.planned,
                todo: vm.counts.toSchedule,
              })}
            />
          </View>
          <View style={styles.actions}>
            {vm.canWrite ? (
              <Button.Secondary
                label={`+ ${t("travel.itinerary.add")}`}
                onPress={vm.onAdd}
                testID={ids.add}
              />
            ) : null}
            <Button.Ghost
              inline
              label={`${t("travel.itinerary.seeAll")} ›`}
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

export default ItinerarySection;
