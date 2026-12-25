import { AdaptiveLayout } from "@components";

import { useRoomsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 185 FR 3-4: the Rooms dialog of an owner (`routines_rooms`, params `ownerId` and `ownerType`): a two column dialog on web
// and tablet, a bottom sheet on the phone (the one view adapts to the density).
function RoomsModal() {
  const vm = useRoomsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default RoomsModal;
