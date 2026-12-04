import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

import { Countdown } from "./tripDates";

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// The countdown copy of the card and the detail (FR 22): "N days to go", "Tomorrow", "Today", "Day X of Y".
function countdownText(countdown: Countdown | null, t: Translate): string {
  if (!countdown) {
    return "";
  }

  switch (countdown.kind) {
    case "day":
      return t("travel.countdown.day", {
        day: countdown.day,
        total: countdown.total,
      });
    case "today":
      return t("travel.countdown.today");
    case "toGo":
      return t(pluralKey("travel.countdown.days", countdown.count), {
        count: countdown.count,
      });
    case "tomorrow":
      return t("travel.countdown.tomorrow");
  }
}

export default countdownText;
export type { Translate };
