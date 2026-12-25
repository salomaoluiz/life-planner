import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface MaintenanceRowProps {
  /** The buttons: "Mark done" and the overflow */
  actions: ReactNode;
  /** The room badge, under the title (wide) */
  badge?: ReactNode;
  /** Phone: a card (radius 16, padding 12x14, gap 8) with the dot, the title and the sub line on top and the last/next over the button below */
  compact?: boolean;
  /** Phone: the dot of the room color before the title */
  dotColor?: string;
  last: ReactNode;
  /** The 12/700 line after the badge ("every 3 months · counts from the last time · Home") */
  meta?: string;
  next: ReactNode;
  /** Spec 186: the stock chips of the task (under the title line on the phone, under the badge line on the web); nothing by default */
  stock?: ReactNode;
  testID?: string;
  /** Wide: the 40 px room tile before the title */
  tile?: ReactNode;
  title: string;
}

const COLUMNS = { actions: 180, last: 1.3, name: 2.2, next: 1.3 };

// Spec 185 (artboards "Web · Manutenção", "Celular · Manutenção"): a row of the maintenance list. Wide: a grid of 2.2fr, 1.3fr, 1.3fr and
// 180 px with a gap of 16 and a padding of 14x18; phone: a card of radius 16.
function MaintenanceRow(props: MaintenanceRowProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    actions: {
      flexDirection: "row",
      gap: 8,
      justifyContent: "flex-end",
      width: COLUMNS.actions,
    },
    bottom: { alignItems: "center", flexDirection: "row", gap: 10 },
    bottomText: { flex: 1 },
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 16,
      borderWidth: 1,
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    cell: { flex: COLUMNS.last, minWidth: 0 },
    dot: {
      backgroundColor: props.dotColor,
      borderRadius: 5,
      flexShrink: 0,
      height: 10,
      marginTop: 6,
      width: 10,
    },
    identity: {
      alignItems: "center",
      flex: COLUMNS.name,
      flexDirection: "row",
      gap: 12,
      minWidth: 0,
    },
    line: { alignItems: "flex-start", flexDirection: "row", gap: 10 },
    lineText: { flex: 1, gap: 2 },
    meta: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    name: { flex: 1, gap: 3, minWidth: 0 },
    wide: {
      alignItems: "center",
      columnGap: 16,
      flexDirection: "row",
      paddingHorizontal: 18,
      paddingVertical: 14,
    },
  });

  if (props.compact) {
    return (
      <View style={styles.card} testID={props.testID}>
        <View style={styles.line}>
          {props.dotColor ? <View style={styles.dot} /> : null}
          <View style={styles.lineText}>
            <Text.Body size={15} value={props.title} weight="800" />
            {props.meta ? (
              <Text.Caption
                color={colors.textSecondary}
                size={12}
                value={props.meta}
                weight="700"
              />
            ) : null}
          </View>
        </View>
        {props.stock}
        <View style={styles.bottom}>
          <View style={styles.bottomText}>
            {props.last}
            {props.next}
          </View>
          {props.actions}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wide} testID={props.testID}>
      <View
        style={styles.identity}
        testID={props.testID && `${props.testID}-identity`}
      >
        {props.tile}
        <View style={styles.name}>
          <Text.Body size={15} value={props.title} weight="800" />
          <View style={styles.meta}>
            {props.badge}
            {props.meta ? (
              <Text.Caption
                color={colors.textSecondary}
                size={12}
                value={props.meta}
                weight="700"
              />
            ) : null}
          </View>
          {props.stock}
        </View>
      </View>
      <View style={styles.cell} testID={props.testID && `${props.testID}-last`}>
        {props.last}
      </View>
      <View style={styles.cell} testID={props.testID && `${props.testID}-next`}>
        {props.next}
      </View>
      <View
        style={styles.actions}
        testID={props.testID && `${props.testID}-actions`}
      >
        {props.actions}
      </View>
    </View>
  );
}

export default MaintenanceRow;
