import sharedInboxTestIds from "@screens/Financial/utils/inboxTestIds";

const inboxScreenTestIds = {
  chip: (id: string) => `financial.inbox.item.${id}.chip`,
  discard: sharedInboxTestIds.itemDiscard,
  empty: "financial.inbox.empty",
  error: "financial.inbox.error",
  group: (key: string) => `financial.inbox.group.${key}`,
  iphone: "financial.inbox.iphone",
  iphoneAction: "financial.inbox.iphone-action",
  loading: "financial.inbox.loading",
  missingFx: (id: string) => `financial.inbox.item.${id}.missing-fx`,
  readOnlyNotice: "financial.inbox.readonly-notice",
  record: sharedInboxTestIds.itemRecord,
  row: sharedInboxTestIds.item,
  screen: "financial.inbox.screen",
  skeleton: "financial.inbox.skeleton",
  summary: "financial.inbox.summary",
  summaryCount: "financial.inbox.summary-count",
  summaryIn: "financial.inbox.summary-in",
  summaryOut: "financial.inbox.summary-out",
  toast: "financial.inbox.toast",
  toastUndo: "financial.inbox.toast-undo",
} as const;

export default inboxScreenTestIds;
