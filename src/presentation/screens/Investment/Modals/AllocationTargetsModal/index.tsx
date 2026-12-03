import { AdaptiveLayout } from "@components";

import { useAllocationTargetsModalViewModel } from "./hooks";
import { Wide } from "./views";

function AllocationTargetsModal() {
  const vm = useAllocationTargetsModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default AllocationTargetsModal;
