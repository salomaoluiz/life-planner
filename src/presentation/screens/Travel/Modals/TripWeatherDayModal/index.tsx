import { AdaptiveLayout } from "@components";

import { useTripWeatherDayViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 158 FR 22 ("Web · Clima do dia", "Celular · Clima no detalhe + dia"): the weather of one day, with arrows to the
// previous and next day; two columns on a wide screen, a bottom sheet on a phone.
function TripWeatherDayModal() {
  const vm = useTripWeatherDayViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripWeatherDayModal;
