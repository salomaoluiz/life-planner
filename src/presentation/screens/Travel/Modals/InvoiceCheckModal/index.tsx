import { AdaptiveLayout } from "@components";

import { useInvoiceCheckViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 163 section 8: "Check invoice", two columns on web and tablet (rows left, IOF and summary right), a full sheet
// on the phone with the summary below.
function InvoiceCheckModal() {
  const vm = useInvoiceCheckViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default InvoiceCheckModal;
