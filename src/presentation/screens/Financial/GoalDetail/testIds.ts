const goalDetailTestIds = {
  action: (name: "archive" | "delete" | "edit" | "reactivate") =>
    `financial.goals.detail.action.${name}`,
  confirmDelete: "financial.goals.detail.confirm-delete",
  history: "financial.goals.detail.history",
  itemLaunch: "financial.goals.detail.item.launch",
  itemSkip: "financial.goals.detail.item.skip",
  itemUndo: "financial.goals.detail.item.undo",
  overlap: (sourceId: string) => `financial.goals.detail.overlap.${sourceId}`,
  overlapCap: (sourceId: string) =>
    `financial.goals.detail.overlap.${sourceId}.cap`,
  plan: "financial.goals.detail.plan",
  screen: "financial.goals.detail.screen",
  source: (sourceId: string) => `financial.goals.detail.source.${sourceId}`,
  tab: (tab: "history" | "plan") => `financial.goals.detail.tab.${tab}`,
  tiles: "financial.goals.detail.tiles",
} as const;

export default goalDetailTestIds;
