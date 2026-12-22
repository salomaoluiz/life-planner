const financingTestIds = {
  card: (id: string) => `financial.financing.list.card.${id}`,
  empty: "financial.financing.list.empty",
  list: "financial.financing.list",
  newButton: "financial.financing.new",
  screen: "financial.financing.screen",
  tab: (tab: "active" | "paid") => `financial.financing.list.tab.${tab}`,
  tiles: "financial.financing.list.tiles",
} as const;

export default financingTestIds;
