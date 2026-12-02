import { AdaptiveLayout } from "@components";

import { useGroupItemsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 133 FR 31-33: the "Agrupar itens" assistant (no `itemId`) and "Juntar com outro item" (with `itemId`).
function GroupItemsModal() {
  const vm = useGroupItemsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default GroupItemsModal;
