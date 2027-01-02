import { AdaptiveLayout } from "@components";

import { useCommentsViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 190 FR 16: the conversation of an occurrence (`routines_comments`): two columns on web and tablet, a sheet on the
// phone.
function CommentsModal() {
  const vm = useCommentsViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default CommentsModal;
