import { View } from "react-native";

import { ExpenseTile } from "@components";
import { useTranslation } from "@presentation/i18n";

import { ExpensesTabVM } from "../hooks";
import useStyles from "../styles";

export interface ExpenseTilesProps {
  compact?: boolean;
  vm: ExpensesTabVM;
}

// Spec 187 FR 14-16 (artboards "Web · Rotina Gastos", "Celular · Gastos"): the web tab shows the tiles in one row (the planned one only
// on the current month); the phone shows the month and the 12 months side by side (the planned value goes into the month sub:
// "+ R$ 89,90 planned") and the stock as a line of its own.
function ExpenseTiles({ compact, vm }: ExpenseTilesProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const planned = vm.tiles.find((tile) => tile.id === "planned");

  if (compact) {
    const stock = vm.tiles.find((tile) => tile.id === "stock");
    const pair = vm.tiles.filter(
      (tile) => tile.id === "month" || tile.id === "last12",
    );

    return (
      <>
        <View style={styles.tilePair}>
          {pair.map((tile) => (
            <View key={tile.id} style={styles.tileCell}>
              <ExpenseTile
                label={tile.label}
                size="compact"
                sub={
                  tile.id === "month" && planned
                    ? t("routines.expenses.tiles.plannedShort", {
                        value: planned.value,
                      })
                    : tile.sub
                }
                testID={tile.testID}
                value={tile.value}
                variant={tile.variant}
              />
            </View>
          ))}
        </View>
        {stock ? (
          <ExpenseTile
            label={stock.label}
            layout="row"
            size="compact"
            testID={stock.testID}
            value={stock.value}
            variant="stock"
          />
        ) : null}
      </>
    );
  }

  return (
    <View style={styles.tileGrid}>
      {vm.tiles.map((tile) => (
        <View key={tile.id} style={styles.tileCell}>
          <ExpenseTile
            label={tile.label}
            sub={tile.sub}
            testID={tile.testID}
            value={tile.value}
            variant={tile.variant}
          />
        </View>
      ))}
    </View>
  );
}

export default ExpenseTiles;
