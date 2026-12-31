import { AdaptiveLayout } from "@components";

import { useTemplatesViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 184 FR 19: Routines › Templates (`/routines/templates`), the 11 ready-made templates by group and the user's own
// ("Your templates": use, rename and describe, delete). It is not a section (no rail item): it belongs to Routines and
// opens from the list header and the empty state. Web and tablet use the wide view, the phone the compact one.
function Templates() {
  const vm = useTemplatesViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Templates;
