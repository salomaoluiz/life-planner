import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

// Spec 180: the card gap is 10 between the title and the rows.
const GAP = 10;

function useStyles() {
  const { theme } = useTheme();

  return {
    styles: StyleSheet.create({ root: { gap: GAP } }),
    theme,
  };
}

export default useStyles;
