import { useState } from "react";
import { View } from "react-native";

import { DashedButton, ModeCard, StockLinkRow, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import {
  ROUTINE_STOCK_MODES,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { StockPickItem } from "../models/stockTaskForm";
import StockItemPicker from "./StockItemPicker";

export interface StockBlockProps {
  // The "Add stock item" button shows (fewer than 5 links and the owner has items).
  canAdd: boolean;
  compact: boolean;
  // A text under the rows (the quantity is wrong).
  errorText?: string;
  // The owner has no stock items and nothing is linked.
  isEmpty: boolean;
  mode: RoutineStockMode;
  onAdd: (item: StockPickItem) => void;
  onModeChange: (mode: RoutineStockMode) => void;
  onQuantityChange: (itemId: string, text: string) => void;
  onRemove: (itemId: string) => void;
  owner: string;
  // The owner's stock items that are not linked yet.
  pickable: StockPickItem[];
  rows: StockRowModel[];
}

// One linked item of the block, as the view model resolved it.
export interface StockRowModel {
  description: string;
  hint: { paused: boolean; stock: string; times: number };
  itemId: string;
  quantityText: string;
  unitLabel: string;
}

const ids = routineTestIds.taskForm;

// Spec 186 FR 3-6 (artboards "Web · Tarefa", "Celular · Tarefa"): the "Consumes from stock" block: a title with its hint, a row per
// linked item, "Add stock item" (a dashed button, hidden at 5) and, with at least one link, the radio "When to take it out".
function StockBlock(props: StockBlockProps) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();
  const [picking, setPicking] = useState(false);

  return (
    <View
      nativeID={ids.stock.block}
      style={{ gap: props.compact ? 14 : 16 }}
      testID={ids.stock.block}
    >
      <View style={{ gap: 4 }}>
        <Text.Body
          size={15}
          value={t("routines.stock.block.title")}
          weight="800"
        />
        <Text.Caption
          color={colors.textSecondary}
          lineHeight={props.compact ? undefined : 19}
          size={props.compact ? 12 : 13}
          value={t("routines.stock.block.hint", { owner: props.owner })}
          weight="600"
        />
      </View>
      <View style={{ gap: props.compact ? 8 : 10 }}>
        {props.rows.map((row) => (
          <StockLinkRow
            compact={props.compact}
            hint={
              row.hint.paused
                ? t("routines.stock.link.paused")
                : t("routines.stock.link.hint", {
                    stock: row.hint.stock,
                    times: row.hint.times,
                  })
            }
            hintTestID={ids.stock.hint(row.itemId)}
            key={row.itemId}
            name={row.description}
            onQuantityChange={(text) =>
              props.onQuantityChange(row.itemId, text)
            }
            onRemove={() => props.onRemove(row.itemId)}
            quantityLabel={t("routines.stock.link.quantity", {
              item: row.description,
            })}
            quantityTestID={ids.stock.quantity(row.itemId)}
            quantityText={row.quantityText}
            removeLabel={t("routines.stock.link.remove", {
              item: row.description,
            })}
            removeTestID={ids.stock.remove(row.itemId)}
            testID={ids.stock.row(row.itemId)}
            unitLabel={row.unitLabel}
            warn={row.hint.paused}
          />
        ))}
        {props.errorText ? (
          <Text.Caption tone="expense" value={props.errorText} />
        ) : null}
        {props.isEmpty ? (
          <Text.Caption
            testID={ids.stock.empty}
            tone="secondary"
            value={t("routines.stock.block.empty")}
          />
        ) : null}
        {props.canAdd ? (
          <DashedButton
            label={t("routines.stock.block.add")}
            onPress={() => setPicking(true)}
            testID={ids.stock.add}
          />
        ) : null}
      </View>
      {props.rows.length > 0 ? (
        <View
          accessibilityRole="radiogroup"
          nativeID={ids.stockModes}
          style={{ gap: 8 }}
          testID={ids.stockModes}
        >
          <Text.Caption
            size={13}
            value={t("routines.stock.mode.title")}
            weight="800"
          />
          {ROUTINE_STOCK_MODES.map((mode) => (
            <ModeCard
              hint={t(`routines.stock.mode.${mode}.hint`)}
              key={mode}
              label={t(`routines.stock.mode.${mode}.title`)}
              onPress={() => props.onModeChange(mode)}
              selected={props.mode === mode}
              size="compact"
              testID={ids.stockMode(mode)}
            />
          ))}
        </View>
      ) : null}
      {picking ? (
        <StockItemPicker
          items={props.pickable}
          onClose={() => setPicking(false)}
          onPick={(item) => {
            setPicking(false);
            props.onAdd(item);
          }}
        />
      ) : null}
    </View>
  );
}

export default StockBlock;
