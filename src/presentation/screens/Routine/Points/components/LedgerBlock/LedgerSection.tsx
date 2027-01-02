import usePointsLedgerModel from "@screens/Routine/Points/hooks/usePointsLedgerModel";

import LedgerBlock from ".";

export interface LedgerSectionProps {
  compact: boolean;
  familyId?: string;
}

// The statement with its own read, mounted only where it is drawn (the wide column and the ledger screen), so the
// phone section never loads it.
function LedgerSection({ compact, familyId }: LedgerSectionProps) {
  const model = usePointsLedgerModel(familyId);

  return <LedgerBlock compact={compact} {...model} />;
}

export default LedgerSection;
