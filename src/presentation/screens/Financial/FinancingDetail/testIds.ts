const financingDetailTestIds = {
  action: (name: "adjust" | "amortize" | "edit" | "term") =>
    `financial.financing.detail.action.${name}`,
  belowMinimum: "financial.financing.detail.belowMinimum",
  confirmDelete: "financial.financing.detail.confirm-delete",
  history: "financial.financing.detail.history",
  historyMore: "financial.financing.detail.history-more",
  more: "financial.financing.detail.more",
  schedule: "financial.financing.detail.schedule",
  scheduleToggle: "financial.financing.detail.schedule-toggle",
  screen: "financial.financing.detail.screen",
  simulateChip: (amount: number) =>
    `financial.financing.simulate.chip.${amount}`,
  simulateMode: (mode: "inst" | "term") =>
    `financial.financing.simulate.mode.${mode}`,
  tiles: "financial.financing.detail.tiles",
  undo: (id: string) => `financial.financing.detail.undo.${id}`,
  unlink: (id: string) => `financial.financing.detail.unlink.${id}`,
} as const;

export default financingDetailTestIds;
