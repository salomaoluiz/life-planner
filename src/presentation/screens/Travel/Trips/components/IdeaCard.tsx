import { View } from "react-native";

import { Badge, Button, Card, IconTile, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import TripUIModel from "@screens/Travel/models/TripUIModel";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "../styles";

export interface IdeaCardProps {
  compact: boolean;
  model: TripUIModel;
  onPlanPress: (id: string) => void;
  onPress: (id: string) => void;
  showOwnerChip: boolean;
}

// Spec 164 FR 12 and the "Web/Celular · Aba Ideias" artboards: cover, name, idea/owner badges, destinations,
// when, duration, travelers, currency, estimated cost and the derived line; the whole card opens the detail.
function IdeaCard({
  compact,
  model,
  onPlanPress,
  onPress,
  showOwnerChip,
}: IdeaCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const whenBase = model.ideaWhen.noForecast
    ? t("travel.idea.when.noForecast")
    : model.ideaWhen.text;
  const when = model.ideaWhen.passed
    ? t("travel.idea.when.passed", { when: whenBase })
    : whenBase;
  const duration =
    model.durationDays > 0
      ? t(pluralKey("travel.idea.days", model.durationDays), {
          count: model.durationDays,
        })
      : undefined;
  const travelers = t(pluralKey("travel.list.travelers", model.travelerCount), {
    count: model.travelerCount,
  });
  const meta = [
    model.ideaDestinationsLine,
    when,
    duration,
    travelers,
    model.currency,
  ]
    .filter(Boolean)
    .join(" · ");
  const estimate = model.ideaEstimate;
  const total = estimate ? estimate.totalText : t("travel.idea.estimate.none");
  // Spec 164 FR 12 and the artboards: the derived line (estimated/per person, per day) and, when > 0, the places saved.
  const derivedParts: string[] = [];

  if (estimate) {
    derivedParts.push(
      estimate.isPerPerson
        ? t("travel.idea.estimate.perPersonLine", {
            amount: estimate.perPersonText,
            count: model.travelerCount,
          })
        : t("travel.idea.estimate.estimated"),
    );
    if (estimate.perDayText) {
      derivedParts.push(
        t("travel.idea.estimate.perDayLine", {
          amount: estimate.perDayText,
        }),
      );
    }
  }
  if (model.placeCount > 0) {
    derivedParts.push(
      t(pluralKey("travel.idea.placesSaved", model.placeCount), {
        count: model.placeCount,
      }),
    );
  }

  const derived = derivedParts.join(" · ");

  const badges = (
    <>
      {showOwnerChip ? (
        <Badge
          label={t(
            model.isFamily ? "travel.badge.family" : "travel.badge.personal",
          )}
        />
      ) : null}
      <Badge label={t("travel.status.IDEA")} tone="accent" />
    </>
  );

  if (compact) {
    return (
      <Card
        accessibilityLabel={model.name}
        onPress={() => onPress(model.id)}
        padding="sm"
        testID={travelTestIds.list.trip(model.id)}
      >
        <View style={styles.ideaRow}>
          <IconTile color={model.color} name={model.icon} size="md" />
          <View style={styles.rowText}>
            <View style={styles.titleLine}>
              <Text.BodyStrong numberOfLines={1} value={model.name} />
              {badges}
            </View>
            <Text.Caption numberOfLines={2} tone="secondary" value={meta} />
            <Text.BodyStrong value={total} />
            {derived ? <Text.Caption tone="secondary" value={derived} /> : null}
          </View>
        </View>
      </Card>
    );
  }

  // Spec 164 and the "Web · Aba Ideias" artboard: icon tile on the left, the data on the right, and the estimate with
  // the secondary "Plan this trip" button aligned at the bottom; the whole card opens the detail.
  return (
    <Card
      accessibilityLabel={model.name}
      onPress={() => onPress(model.id)}
      testID={travelTestIds.list.trip(model.id)}
    >
      <View style={styles.ideaWide}>
        <IconTile color={model.color} name={model.icon} size="lg" />
        <View style={styles.ideaWideBody}>
          <View style={styles.cardTitleRow}>
            <Text.BodyStrong numberOfLines={2} value={model.name} />
            <View style={styles.titleLine}>{badges}</View>
          </View>
          <Text.Caption tone="secondary" value={meta} />
          <View style={styles.ideaWideFooter}>
            <View style={styles.ideaWideEstimate}>
              <Text.BodyStrong value={total} />
              {derived ? (
                <Text.Caption tone="secondary" value={derived} />
              ) : null}
            </View>
            <Button.Secondary
              label={t("travel.idea.plan.title")}
              onPress={() => onPlanPress(model.id)}
              testID={travelTestIds.list.planIdea(model.id)}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}

export default IdeaCard;
