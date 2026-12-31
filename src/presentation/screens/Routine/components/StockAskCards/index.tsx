import { View } from "react-native";

import { FormColumns, StockAskCard, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { AskCardModel } from "@screens/Routine/Modals/MarkStockModal/models/markStockModel";
import routineTestIds from "@screens/Routine/testIds";

export interface StockAskCardsProps {
  cards: AskCardModel[];
  // The phone sheet: the cards one under the other with the short toggle labels.
  compact: boolean;
  onQuantityChange: (itemId: string, text: string) => void;
  onToggleSkip: (itemId: string) => void;
}

const ids = routineTestIds.markSheet;

const BADGE = {
  low: "routines.stock.badge.low",
  ok: "routines.stock.badge.ok",
  out: "routines.stock.badge.out",
  review: "routines.stock.badge.review",
} as const satisfies Record<AskCardModel["badgeKey"], string>;

function skipKey(skipped: boolean, compact: boolean) {
  if (compact) {
    return skipped
      ? ("routines.stock.ask.takeShort" as const)
      : ("routines.stock.ask.skipShort" as const);
  }

  return skipped
    ? ("routines.stock.ask.take" as const)
    : ("routines.stock.ask.skip" as const);
}

// Spec 186 FR 8-9 (artboards "Web · Marcar feita com estoque", "Celular · Hoje" sheet): the hint and a card per linked item
// (quantity, "Don't take out this time"): two columns in the 820 dialog, one under the other on the phone. The ask modal and
// the Mark done dialog of an `ASK` task share it.
function StockAskCards(props: StockAskCardsProps) {
  const { t } = useTranslation();
  const compact = props.compact;

  const cards = props.cards.map((card) => {
    let line = t("routines.stock.link.paused");

    if (card.line.kind === "list") {
      line = t("routines.stock.ask.inStockList", { stock: card.line.stock });
    } else if (card.line.kind === "inStock") {
      line = t("routines.stock.ask.inStockTimes", {
        stock: card.line.stock,
        times: card.line.times,
      });
    }

    return (
      <StockAskCard
        badgeLabel={t(BADGE[card.badgeKey])}
        badgeState={card.state}
        badgeTestID={ids.stock.badge(card.itemId)}
        compact={compact}
        key={card.itemId}
        name={card.name}
        onQuantityChange={(text) => props.onQuantityChange(card.itemId, text)}
        onToggleSkip={() => props.onToggleSkip(card.itemId)}
        quantityLabel={t("routines.stock.ask.quantity")}
        quantityTestID={ids.stock.quantity(card.itemId)}
        quantityText={card.text}
        skipped={card.skipped}
        stockLine={line}
        testID={`${ids.screen}.card.${card.itemId}`}
        toggleLabel={t(skipKey(card.skipped, compact))}
        toggleTestID={ids.stock.skip(card.itemId)}
        unitLabel={card.unitLabel}
      />
    );
  });
  const half = Math.ceil(cards.length / 2);

  return (
    <View style={{ gap: compact ? 12 : 16 }}>
      <Text.Caption
        size={compact ? 12 : 13}
        tone="secondary"
        value={t("routines.stock.ask.hint")}
        weight="600"
      />
      {compact || cards.length < 2 ? (
        <View style={{ gap: 12 }}>{cards}</View>
      ) : (
        <FormColumns
          columnGap={16}
          left={<View style={{ gap: 16 }}>{cards.slice(0, half)}</View>}
          plain
          right={<View style={{ gap: 16 }}>{cards.slice(half)}</View>}
        />
      )}
    </View>
  );
}

export default StockAskCards;
