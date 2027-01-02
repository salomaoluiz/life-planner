import { AdaptiveLayout } from "@components";

import { usePointsSettingsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 189 FR 1-3: "Points settings": the switch of the family, on a sheet (there is no routines settings screen).
function PointsSettingsModal() {
  const vm = usePointsSettingsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PointsSettingsModal;
