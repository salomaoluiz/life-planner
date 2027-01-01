// The Home tab stays mounted under the tabs: the inbox screen namespaces its rows (`financial.inbox.screen.item.*`)
// so the shared `financial.inbox.item.*` ids of the Home group stay unambiguous on the accessibility tree.
function item(id: string) {
  return `financial.inbox.screen.item.${id}`;
}

const inboxScreenTestIds = {
  chip: (id: string) => `${item(id)}.chip`,
  discard: (id: string) => `${item(id)}.discard`,
  empty: "financial.inbox.empty",
  error: "financial.inbox.error",
  group: (key: string) => `financial.inbox.group.${key}`,
  iphone: "financial.inbox.iphone",
  iphoneAction: "financial.inbox.iphone-action",
  loading: "financial.inbox.loading",
  missingFx: (id: string) => `${item(id)}.missing-fx`,
  readOnlyNotice: "financial.inbox.readonly-notice",
  record: (id: string) => `${item(id)}.record`,
  row: item,
  screen: "financial.inbox.screen",
  skeleton: "financial.inbox.skeleton",
  summary: "financial.inbox.summary",
  summaryCount: "financial.inbox.summary-count",
  summaryIn: "financial.inbox.summary-in",
  summaryOut: "financial.inbox.summary-out",
  toast: "financial.inbox.toast",
  toastUndo: "financial.inbox.toast-undo",
  upcomingButton: "financial.inbox.upcomingButton",
  upcomingPanel: "financial.inbox.upcomingPanel",
  upcomingPanelBars: "financial.inbox.upcomingPanel-bars",
  upcomingPanelOpen: "financial.inbox.upcomingPanel.open",
} as const;

export default inboxScreenTestIds;
