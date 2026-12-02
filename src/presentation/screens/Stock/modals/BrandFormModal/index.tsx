import { AdaptiveLayout } from "@components";

import { useBrandFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 133 FR 26: create (or edit) a brand of an item: name, description, code, estimated price, notes.
function BrandFormModal() {
  const vm = useBrandFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default BrandFormModal;
