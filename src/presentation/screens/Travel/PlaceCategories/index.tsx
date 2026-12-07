import { AdaptiveLayout } from "@components";

import { usePlaceCategoriesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 FR 12: the place categories of an owner with the places that use each (archive, edit, delete).
function TravelPlaceCategories() {
  const vm = usePlaceCategoriesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelPlaceCategories;
