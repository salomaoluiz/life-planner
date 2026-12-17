import { View } from "react-native";

import { Toast } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import useTravelHomeViewModel from "@screens/Home/hooks/useTravelHomeViewModel";
import { TravelCardUIModel } from "@screens/Home/models/TravelHomeUIModel";

import useStyles from "./styles";
import TripAfterCard from "./TripAfterCard";
import TripBeforeCard from "./TripBeforeCard";
import TripCollapsedRow from "./TripCollapsedRow";
import TripDuringCard from "./TripDuringCard";

interface Props {
  isSplitLayout: boolean;
  travel: Travel;
}

type Travel = ReturnType<typeof useTravelHomeViewModel>;

// Spec 154: up to two cards side by side on the wide layout, stacked on the phone with the second one collapsed
// next to a card in progress (FR 17). Errors hide the section (the Home blocks fail on their own).
function TravelSectionBody({ isSplitLayout, travel }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const cards = travel.data?.cards ?? [];

  if (travel.isLoading) {
    return travel.lastPlacement ? <Skeleton.Card /> : null;
  }

  function summaryOf(card: TravelCardUIModel) {
    if (card.moment === "BEFORE") {
      return { head: card.before.head, summary: card.before.summary };
    }
    if (card.moment === "AFTER") {
      return { head: card.after.head, summary: card.after.summary };
    }

    return { head: card.during.head, summary: card.during.summary };
  }

  function renderCard(card: TravelCardUIModel, collapsed: boolean) {
    if (collapsed) {
      const { head, summary } = summaryOf(card);

      return (
        <TripCollapsedRow
          head={head}
          onOpen={travel.onOpen}
          summary={summary}
        />
      );
    }
    if (card.moment === "DURING") {
      return (
        <TripDuringCard
          model={card.during}
          onAddExpense={travel.onAddExpense}
          onCopyCode={(code) => void travel.onCopyCode(code)}
          onOpen={travel.onOpen}
        />
      );
    }
    if (card.moment === "BEFORE") {
      return (
        <TripBeforeCard
          model={card.before}
          onLine={travel.onLine}
          onOpen={travel.onOpen}
          onStart={travel.onStart}
        />
      );
    }

    return (
      <TripAfterCard
        model={card.after}
        onClosing={travel.onClosing}
        onComplete={travel.onComplete}
        onDismiss={travel.onDismiss}
        onEstimated={travel.onEstimated}
        onReport={travel.onReport}
        onSettlement={travel.onSettlement}
      />
    );
  }

  return (
    <View style={isSplitLayout ? styles.grid : styles.stack}>
      {cards.map((card, index) => (
        <View
          key={`${card.moment}-${index}`}
          style={isSplitLayout ? styles.cell : undefined}
        >
          {renderCard(
            card,
            !isSplitLayout && index === 1 && cards[0].moment === "DURING",
          )}
        </View>
      ))}
      {isSplitLayout && cards.length === 1 ? (
        <View style={styles.cell} />
      ) : null}
      <Toast
        message={t("travel.booking.copied")}
        onHide={travel.onCopied}
        visible={travel.copied}
      />
    </View>
  );
}

export default TravelSectionBody;
