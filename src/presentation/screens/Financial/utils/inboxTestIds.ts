const inboxTestIds = {
  group: "home.upcoming.inbox.group",
  item: (id: string) => `financial.inbox.item.${id}`,
  itemDiscard: (id: string) => `financial.inbox.item.${id}.discard`,
  itemRecord: (id: string) => `financial.inbox.item.${id}.record`,
  readOnlyNotice: "home.upcoming.inbox.readOnly",
  seeAll: "home.upcoming.inbox.seeAll",
  sheet: "home.upcoming.inbox.sheet",
  toast: "home.upcoming.inbox.toast",
  toastUndo: "home.upcoming.inbox.toast-undo",
} as const;

export default inboxTestIds;
