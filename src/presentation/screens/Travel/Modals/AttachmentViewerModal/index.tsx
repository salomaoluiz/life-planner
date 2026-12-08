import { AdaptiveLayout } from "@components";

import { useAttachmentViewerViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 152 FR 17 ("Web · Visualizador de imagem", "Celular · Visualizador"): the images and PDFs of a booking in order.
function AttachmentViewerModal() {
  const vm = useAttachmentViewerViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default AttachmentViewerModal;
