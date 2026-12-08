import { AdaptiveLayout } from "@components";

import { useDayPickerViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 150 FR 14 ("Celular · Agendar / mover para outro dia"): the day picker of "Schedule" and "Move to another day".
function DayPickerModal() {
  const vm = useDayPickerViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default DayPickerModal;
