import { AdaptiveLayout } from "@components";

import { useTemplateEditViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 184 FR 20: renames a saved template and changes its description.
function TemplateEditModal() {
  const vm = useTemplateEditViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TemplateEditModal;
