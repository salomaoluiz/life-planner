import { AdaptiveLayout } from "@components";

import { useRewardFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 189 FR 12: "New reward" / "Edit reward": two columns on web and tablet, a sheet on the phone.
function RewardFormModal() {
  const vm = useRewardFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default RewardFormModal;
