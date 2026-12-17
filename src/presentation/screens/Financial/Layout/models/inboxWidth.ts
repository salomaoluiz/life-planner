const MIN_WIDTH = 960;
const WINDOW_SHARE = 0.7;

// Spec 165 F3: the inbox screen is two columns on web/tablet (list + summary/iPhone cards), so it gets room
// like the Overview. The rail only exists on the expanded breakpoint.
function inboxMaxWidth(
  windowWidth: number,
  railWidth: number,
  railVisible: boolean,
) {
  return Math.min(
    Math.max(MIN_WIDTH, windowWidth * WINDOW_SHARE),
    windowWidth - (railVisible ? railWidth : 0),
  );
}

export default inboxMaxWidth;
