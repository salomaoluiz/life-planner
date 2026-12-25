import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  FormColumns,
  StockAskCard,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MarkStockVM } from "../hooks";
import { AskBadgeKey } from "../models/markStockModel";

const ids = routineTestIds.markSheet;

const BADGE = {
  low: "routines.stock.badge.low",
  ok: "routines.stock.badge.ok",
  out: "routines.stock.badge.out",
  review: "routines.stock.badge.review",
} as const satisfies Record<AskBadgeKey, string>;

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

// Spec 186 FR 8-9 (artboards "Web · Marcar feita com estoque", "Celular · Hoje" sheet): the 820 dialog has the cards in two
// columns, the phone sheet one under the other with the confirm and Cancel stacked below.
function Wide({ vm }: AdaptiveViewProps<MarkStockVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  const cards = vm.cards.map((card) => {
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
        onQuantityChange={(text) => vm.onQuantityChange(card.itemId, text)}
        onToggleSkip={() => vm.onToggleSkip(card.itemId)}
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

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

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
        {vm.errorKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.errorKey)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth={compact}
          label={t("routines.stock.ask.confirm")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "dialog" : "footer"}
          strong
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Outline
          fullWidth={compact}
          label={t("routines.stock.ask.cancel")}
          onPress={vm.onCancel}
          size="footer"
          strong
          testID={ids.cancel}
        />
      }
      frame="markStock"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      testID={ids.screen}
      title={vm.title}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
