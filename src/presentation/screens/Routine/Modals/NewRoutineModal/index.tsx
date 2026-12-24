import { AdaptiveLayout } from "@components";

import { useNewRoutineViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 184 FR 10-14: "New routine": start from scratch or from a template, review it and create the routine with its tasks.
// A two column dialog on web and tablet, a bottom sheet on the phone (the one view adapts to the density).
function NewRoutineModal() {
  const vm = useNewRoutineViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default NewRoutineModal;
