import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { financingDetailPath } from "@screens/Financial/Financing/models/financingFormat";
import { goalDetailPath } from "@screens/Financial/Goals/models/goalFormat";

const REINVESTMENT_SETTINGS_PATH = "/investments/settings";

// Spec 172 FR 9: where a tap on an upcoming row (or its origin) goes: the financing, the goal or the reinvestment
// settings. Never the record modal (an upcoming item is not recordable yet).
function upcomingOriginPath(
  source: UpcomingInboxSource,
  originId: string,
): string {
  if (source === "FINANCING") {
    return financingDetailPath(originId);
  }
  if (source === "GOAL") {
    return goalDetailPath(originId);
  }

  return REINVESTMENT_SETTINGS_PATH;
}

export { REINVESTMENT_SETTINGS_PATH };
export default upcomingOriginPath;
