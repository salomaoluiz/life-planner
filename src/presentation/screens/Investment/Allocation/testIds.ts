const allocationTestIds = {
  afterRow: (assetClass: string) =>
    `investment.allocation.after-row-${assetClass}`,
  amount: "investment.allocation.amount",
  assetNoInvest: (assetId: string) =>
    `investment.allocation.asset-no-invest-${assetId}`,
  assetScoreDecrease: (assetId: string) =>
    `investment.allocation.asset-score-${assetId}-decrease`,
  assetScoreIncrease: (assetId: string) =>
    `investment.allocation.asset-score-${assetId}-increase`,
  block: (index: number) => `investment.allocation.block-${index}`,
  blockExisting: (index: number) =>
    `investment.allocation.block-${index}-existing`,
  blockNewTitle: (index: number) =>
    `investment.allocation.block-${index}-new-title`,
  blockRecord: (index: number) => `investment.allocation.block-${index}-record`,
  classChip: (assetClass: string) =>
    `investment.allocation.class-chip-${assetClass}`,
  classRow: (assetClass: string) =>
    `investment.allocation.class-row-${assetClass}`,
  editTargets: "investment.allocation.edit-targets",
  empty: "investment.allocation.empty",
  errorRetry: "investment.allocation.error-retry",
  furthest: "investment.allocation.furthest",
  maxInClassInput: (assetClass: string) =>
    `investment.allocation.max-in-class-input-${assetClass}`,
  maxPortfolioInput: "investment.allocation.max-portfolio-input",
  noBlocks: "investment.allocation.no-blocks",
  ownerFilter: "investment.allocation.owner-filter",
  ownerTitle: (ownerId: string) =>
    `investment.allocation.owner-title-${ownerId}`,
  pickOwner: "investment.allocation.pick-owner",
  screen: "investment.allocation.screen",
  section: "investment.allocation.section",
  seeRecommendation: "investment.allocation.see-recommendation",
  simulatorAmount: "investment.allocation.simulator-amount",
  simulatorMax: (count: number) =>
    `investment.allocation.simulator-max-${count}`,
  simulatorMinBlock: "investment.allocation.simulator-min-block",
  staleQuotes: "investment.allocation.stale-quotes",
  targetsInput: (assetClass: string) =>
    `investment.allocation.targets-input-${assetClass}`,
  targetsSave: "investment.allocation.targets-save",
  targetsSum: "investment.allocation.targets-sum",
} as const;

export default allocationTestIds;
