import { StyleSheet, View } from "react-native";

import { StockChip, StockStateBadge, Text } from "@components";
import {
  RoutineStockLinkLite,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import { routineQuantityLabel } from "@domain/services/routine/routineQuantityLabel";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { daysUntil } from "@screens/Routine/Modals/TaskFormModal/models/stockTaskForm";

export interface StockLineItem extends RoutineStockLinkLite {
  // Only the task view (`GET /routines/:id`) carries the day the item runs out by the routines.
  forecastEmptyDate?: null | string;
}

export interface StockLinesProps {
  // The phone row: the compact chip (24) and badge (22), nothing else.
  compact?: boolean;
  // The task view: the "runs out in ~N days" line under the item (needs `today`).
  forecast?: boolean;
  items: StockLineItem[];
  // The wide rows: "1.2 kg · enough for ~6 times" beside the chip.
  left?: boolean;
  // Given only on the wide rows: "Takes out automatically" / "Asks when marked done".
  mode?: RoutineStockMode;
  taskId: string;
  // The `stockBadge`, `stockChip` and `stockMode` ids of the screen (the screen's id object can be passed whole).
  testIDs: {
    stockBadge: (taskId: string, itemId: string) => string;
    stockChip: (taskId: string, itemId: string) => string;
    stockMode: (taskId: string) => string;
  };
  today?: string;
}

const BADGE_KEYS = {
  LOW: "routines.stock.badge.low",
  OK: "routines.stock.badge.ok",
  OUT: "routines.stock.badge.out",
  PAUSED: "routines.stock.badge.review",
} as const;

// Spec 186 FR 16-17 (artboards "Web · Hoje com consumo do estoque", "Celular · Hoje"): one line per linked item (a purple chip
// "200 g of Dog food", the badge only when the item is low, out or paused), then the mode label of the task on the wide rows.
function StockLines(props: StockLinesProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const languageTag = useLocaleTag();
  const size = props.compact ? "compact" : "default";
  const styles = StyleSheet.create({
    line: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: props.compact ? 6 : 8,
    },
    root: { gap: props.compact ? 4 : 6, paddingTop: theme.sizes.spacing.xxs },
  });

  if (props.items.length === 0) {
    return null;
  }

  function leftText(item: StockLineItem): string {
    if (item.state === "PAUSED") {
      return "";
    }

    const stock = routineQuantityLabel(
      item.stockQuantity,
      item.unit,
      languageTag,
    );

    return item.state === "OUT"
      ? t("routines.stock.ask.inStockList", { stock })
      : t("routines.stock.rowLeft", { stock, times: item.timesLeft });
  }

  function forecastText(item: StockLineItem): string {
    if (!props.forecast || !props.today || !item.forecastEmptyDate) {
      return "";
    }

    return t("routines.stock.forecast.runsOut", {
      date: new Intl.DateTimeFormat(languageTag, {
        day: "numeric",
        month: "short",
      }).format(new Date(`${item.forecastEmptyDate}T12:00:00`)),
      days: Math.max(daysUntil(item.forecastEmptyDate, props.today), 0),
      item: item.description,
    });
  }

  return (
    <View style={styles.root}>
      {props.items.map((item) => {
        const left = props.left ? leftText(item) : "";
        const forecast = forecastText(item);

        return (
          <View key={item.itemId}>
            <View style={styles.line}>
              <StockChip
                label={t("routines.stock.chip", {
                  item: item.description,
                  quantity: routineQuantityLabel(
                    item.quantity,
                    item.unit,
                    languageTag,
                  ),
                })}
                size={size}
                testID={props.testIDs.stockChip(props.taskId, item.itemId)}
              />
              <StockStateBadge
                label={t(BADGE_KEYS[item.state])}
                size={size}
                state={item.state}
                testID={props.testIDs.stockBadge(props.taskId, item.itemId)}
              />
              {left ? (
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={left}
                  weight="600"
                />
              ) : null}
            </View>
            {forecast ? (
              <Text.Caption
                size={12}
                tone="secondary"
                value={forecast}
                weight="600"
              />
            ) : null}
          </View>
        );
      })}
      {props.mode ? (
        <Text.Caption
          size={12}
          testID={props.testIDs.stockMode(props.taskId)}
          tone="secondary"
          value={t(`routines.stock.modeLabel.${props.mode}`)}
          weight="700"
        />
      ) : null}
    </View>
  );
}

export default StockLines;
