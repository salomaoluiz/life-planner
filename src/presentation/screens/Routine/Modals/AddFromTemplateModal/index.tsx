import { AdaptiveLayout } from "@components";

import { useAddFromTemplateViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 184 FR 15-16: adds the tasks of a template to a routine (a two column dialog on web, a bottom sheet on the phone).
function AddFromTemplateModal() {
  const vm = useAddFromTemplateViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default AddFromTemplateModal;
