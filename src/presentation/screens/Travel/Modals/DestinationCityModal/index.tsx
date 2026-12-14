import { AdaptiveLayout } from "@components";

import { useDestinationCityViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 158 FR 6 ("Web · Escolher a cidade do destino"): pick which city of the destination's country is used for the weather.
function DestinationCityModal() {
  const vm = useDestinationCityViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default DestinationCityModal;
