import { AdaptiveLayout } from "@components";

import { useCalendarViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 153 FR 20: "Add to calendar": what goes in, the private link (subscribe, copy, regenerate, stop) and the .ics.
function CalendarModal() {
  const vm = useCalendarViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default CalendarModal;
