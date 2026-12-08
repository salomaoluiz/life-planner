import { AdaptiveLayout } from "@components";

import { useItineraryDayViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 150 FR 2 ("Web · Editar dia"): the city and the title of a day; small on the web, a bottom sheet on the phone.
function ItineraryDayModal() {
  const vm = useItineraryDayViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ItineraryDayModal;
