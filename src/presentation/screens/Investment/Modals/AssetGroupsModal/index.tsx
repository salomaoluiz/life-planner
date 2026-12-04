import { AdaptiveLayout } from "@components";

import { useAssetGroupsModalViewModel } from "./hooks";
import { Wide } from "./views";

function AssetGroupsModal() {
  const vm = useAssetGroupsModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default AssetGroupsModal;
