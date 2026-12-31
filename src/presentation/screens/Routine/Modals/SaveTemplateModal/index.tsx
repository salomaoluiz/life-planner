import { AdaptiveLayout } from "@components";

import { useSaveTemplateViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 184 FR 17-18: saves a routine as a template (new or replace). A two column dialog on web, a bottom sheet on the phone.
function SaveTemplateModal() {
  const vm = useSaveTemplateViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SaveTemplateModal;
