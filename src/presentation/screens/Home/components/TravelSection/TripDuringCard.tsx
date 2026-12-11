import { View } from "react-native";

import { Button, Callout, Card, LimitBar, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { TravelDuringCardUIModel } from "@screens/Home/models/TravelHomeUIModel";
import homeTestIds from "@screens/Home/testIds";

import CardHead from "./CardHead";
import useStyles from "./styles";

interface Props {
  model: TravelDuringCardUIModel;
  onAddExpense: (id: string) => void;
  onCopyCode: (code: string) => void;
  onOpen: (id: string) => void;
}

const CALLOUT_TONES = {
  accent: "accent",
  error: "expense",
  neutral: "neutral",
  warning: "warning",
} as const;
const BAR_TONES = {
  accent: "accent",
  error: "error",
  neutral: "accent",
  warning: "warning",
} as const;

// Spec 154 FR 11-14: the day panel numbers (147), the itinerary of today (150/151) and "+ Expense".
function TripDuringCard({ model, onAddExpense, onCopyCode, onOpen }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { allowance, fallback, head, itinerary } = model;

  function renderMoney() {
    if (allowance) {
      return (
        <Callout tone={CALLOUT_TONES[model.tone]}>
          <Text.Overline
            value={t(
              allowance.over
                ? "home.travel.overToday"
                : "home.travel.leftToday",
            )}
          />
          <View testID={homeTestIds.travelLeftToday}>
            <Text.Display value={allowance.leftText} />
          </View>
          {allowance.destinationText ? (
            <Text.Caption
              tone="secondary"
              value={`≈ ${allowance.destinationText}`}
            />
          ) : null}
          <LimitBar
            accessibilityLabel={t("home.travel.spentToday")}
            consumedPct={allowance.usedPct}
            projectedPct={0}
            tone={BAR_TONES[model.tone]}
          />
          <Text.Caption
            tone="secondary"
            value={`${t("home.travel.spentToday")} ${allowance.spentText} · ${t("home.travel.dayAmount")} ${allowance.amountText}`}
          />
        </Callout>
      );
    }
    if (model.isExhausted) {
      return (
        <Callout tone="expense">
          <Text.BodyStrong value={t("home.travel.budgetUsedUp")} />
        </Callout>
      );
    }
    if (fallback) {
      return (
        <Callout tone="neutral">
          <Text.Body
            value={
              fallback.averageText
                ? t("home.travel.spentAverage", {
                    average: fallback.averageText,
                    spent: fallback.spentText,
                  })
                : `${t("home.travel.spentToday")} ${fallback.spentText}`
            }
          />
        </Callout>
      );
    }

    return null;
  }

  function renderItinerary() {
    if (!itinerary) {
      return null;
    }

    const next = itinerary.nextBooking;
    const footer = [
      itinerary.moreCount > 0
        ? t("home.travel.moreItems", { count: itinerary.moreCount })
        : undefined,
      next
        ? t("home.travel.nextBooking", {
            ...next.params,
            event: t(
              `travel.booking.event.${next.params?.event as string}` as TranslationKeys,
            ),
          })
        : undefined,
    ]
      .filter(Boolean)
      .join(" · ");

    return (
      <View style={styles.lines}>
        <Text.Overline value={t("home.travel.itineraryToday")} />
        {itinerary.items.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={
              itinerary.tomorrow
                ? `${t("home.travel.nothingToday")} · ${t("home.travel.tomorrowFirst", itinerary.tomorrow).trim()}`
                : t("home.travel.nothingToday")
            }
          />
        ) : (
          itinerary.items.map((item) => (
            <View
              key={item.id}
              style={styles.itemRow}
              testID={homeTestIds.travelItineraryItem}
            >
              <View style={styles.itemTime}>
                <Text.BodyStrong value={item.time} />
              </View>
              <View style={styles.body}>
                <Text.Body numberOfLines={1} value={item.name} />
              </View>
              {item.code ? (
                <Button.Secondary
                  label={t("home.travel.copyCode")}
                  onPress={() => onCopyCode(item.code as string)}
                  testID={homeTestIds.travelCopyCode}
                />
              ) : null}
            </View>
          ))
        )}
        {footer ? <Text.Caption tone="secondary" value={footer} /> : null}
      </View>
    );
  }

  return (
    <Card fill padding="md" testID={homeTestIds.travelCard("during")}>
      <View style={styles.card}>
        <CardHead
          head={head}
          subtitle={t(model.dayLine.key, model.dayLine.params)}
        />
        {renderMoney()}
        {renderItinerary()}
        <View style={styles.actions}>
          {head.canWrite ? (
            <Button.Primary
              label={t("home.travel.addExpense")}
              onPress={() => onAddExpense(head.id)}
              testID={homeTestIds.travelAddExpense}
            />
          ) : null}
          <Button.Secondary
            label={t("home.travel.openTrip")}
            onPress={() => onOpen(head.id)}
            testID={homeTestIds.travelOpen}
          />
        </View>
      </View>
    </Card>
  );
}

export default TripDuringCard;
