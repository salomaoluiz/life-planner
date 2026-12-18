import { StyleSheet } from "react-native";

import { useTheme } from "@presentation/theme";

function useStyles() {
  const { theme } = useTheme();
  const { spacing } = theme.sizes;

  return {
    styles: StyleSheet.create({
      expiry: { gap: spacing.xs },
      form: { gap: spacing.md },
      helpBody: { gap: spacing.sm },
      helpFields: { gap: spacing.xxs },
      helpSteps: { gap: spacing.xs },
      helpToggle: { gap: spacing.sm },
    }),
    theme,
  };
}

export default useStyles;
