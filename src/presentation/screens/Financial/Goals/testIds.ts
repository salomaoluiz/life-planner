const goalsTestIds = {
  archive: (id: string) => `financial.goals.list.card.${id}.archive`,
  card: (id: string) => `financial.goals.list.card.${id}`,
  changeDeadline: (id: string) =>
    `financial.goals.list.card.${id}.change-deadline`,
  empty: "financial.goals.list.empty",
  list: "financial.goals.list",
  newButton: "financial.goals.new",
  reactivate: (id: string) => `financial.goals.list.card.${id}.reactivate`,
  screen: "financial.goals.screen",
  tab: (tab: "active" | "archived") => `financial.goals.list.tab.${tab}`,
  tiles: "financial.goals.list.tiles",
  tripCard: (tripId: string) => `financial.goals.list.tripCard.${tripId}`,
} as const;

export default goalsTestIds;
