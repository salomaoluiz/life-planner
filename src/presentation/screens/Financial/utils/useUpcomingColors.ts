import { getToneColors } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";

import { upcomingTone } from "./upcomingFormat";

// Spec 172: the dot / bar color of each origin type, read from the theme tones (no hard-coded hex).
function useUpcomingColors() {
  const { colors } = useKitTheme();
  const tones = getToneColors(colors);

  return {
    colorOf: (source: UpcomingInboxSource) =>
      tones[upcomingTone(source)].foreground,
    softOf: (source: UpcomingInboxSource) =>
      tones[upcomingTone(source)].background,
  };
}

export default useUpcomingColors;
