import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface CardSliceProps {
  children: React.ReactNode;
  /** A hairline on top, to separate a row from the one above */
  divider?: boolean;
  /** Where the slice sits in the card: `single` is a whole card, `top` opens it, `bottom` closes it */
  edge: "bottom" | "middle" | "single" | "top";
  testID?: string;
}

// Spec 140: one card spread over several rows of a virtualized list (the block of a class): each list entry paints
// its own slice of the border, so the pieces read as one rounded card.
function CardSlice(props: CardSliceProps) {
  const { colors, radius } = useKitTheme();
  const { edge } = props;
  const opensCard = edge === "single" || edge === "top";
  const closesCard = edge === "single" || edge === "bottom";
  const styles = StyleSheet.create({
    divider: {
      borderTopColor: colors.border,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    root: {
      backgroundColor: colors.surface,
      borderBottomLeftRadius: closesCard ? radius.lg : 0,
      borderBottomRightRadius: closesCard ? radius.lg : 0,
      borderBottomWidth: closesCard ? 1 : 0,
      borderColor: colors.border,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderTopLeftRadius: opensCard ? radius.lg : 0,
      borderTopRightRadius: opensCard ? radius.lg : 0,
      borderTopWidth: opensCard ? 1 : 0,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={props.divider ? styles.divider : undefined}>
        {props.children}
      </View>
    </View>
  );
}

export default CardSlice;
