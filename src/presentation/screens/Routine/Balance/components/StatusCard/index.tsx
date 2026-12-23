import { StatusPanel } from "@components";
import { StatusUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import routineTestIds from "@screens/Routine/testIds";

export interface StatusCardProps {
  compact: boolean;
  status: StatusUI;
}

const ids = routineTestIds.balance;
const TONES = {
  balanced: "income",
  past: "neutral",
  unbalanced: "warning",
} as const;

// Spec 176 FR 13: "Balanced week" (green) / "Uneven split this week" (orange) with the difference sentence, and on a
// past week only the one line (the tint is the soft colour of the tone, drawn by the kit).
function StatusCard({ compact, status }: StatusCardProps) {
  return (
    <StatusPanel
      dense={compact}
      testID={ids.status}
      text={status.text}
      textTestID={ids.statusText}
      title={status.title}
      tone={TONES[status.kind]}
    />
  );
}

export default StatusCard;
