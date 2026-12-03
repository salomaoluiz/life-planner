import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";

// Spec 140: the colour of each class (square, allocation bar and chips), the one of the overview (110).
function useClassPalette() {
  const { isDark } = useTheme();

  return investmentClassPalette[isDark ? "dark" : "light"];
}

export default useClassPalette;
