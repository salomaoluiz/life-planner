// Spec 142: `<module>.<screen>.<element>`.
const matrixTestIds = {
  analysis: {
    chooseGroups: "investment.matrix.analysis-choose-groups",
    groups: "investment.matrix.analysis-groups",
    history: "investment.matrix.analysis-history",
    root: "investment.matrix.analysis",
    score: "investment.matrix.analysis-score",
  },
  assetGroups: {
    group: (groupId: string) => `investment.matrix.asset-groups-${groupId}`,
    manage: "investment.matrix.asset-groups-manage",
    root: "investment.matrix.asset-groups",
    save: "investment.matrix.asset-groups-save",
  },
  classChip: "investment.matrix.class-chip",
  copy: "investment.matrix.copy",
  copyModal: {
    group: (groupId: string) => `investment.matrix.copy-group-${groupId}`,
    root: "investment.matrix.copy-modal",
    save: "investment.matrix.copy-save",
    source: "investment.matrix.copy-source",
  },
  emptyScratch: "investment.matrix.empty-scratch",
  emptyTemplate: "investment.matrix.empty-template",
  errorRetry: "investment.matrix.error-retry",
  groupCard: (groupId: string) => `investment.matrix.group-${groupId}`,
  groupModal: {
    addQuestion: "investment.matrix.group-add-question",
    applyExisting: "investment.matrix.group-apply-existing",
    classChip: "investment.matrix.group-class",
    default: "investment.matrix.group-default",
    kind: "investment.matrix.group-kind",
    name: "investment.matrix.group-name",
    question: (index: number) => `investment.matrix.group-question-${index}`,
    root: "investment.matrix.group-modal",
    save: "investment.matrix.group-save",
    weight: "investment.matrix.group-weight",
  },
  history: {
    changedOnly: "investment.matrix.history-changed-only",
    next: "investment.matrix.history-next",
    previous: "investment.matrix.history-previous",
    root: "investment.matrix.history",
  },
  newGroup: "investment.matrix.new-group",
  ownerFilter: "investment.matrix.owner-filter",
  pickOwner: "investment.matrix.pick-owner",
  review: {
    answer: (position: string) => `investment.matrix.answer-${position}`,
    continue: "investment.matrix.review-continue",
    group: (groupId: string) => `investment.matrix.review-group-${groupId}`,
    groupsLink: "investment.matrix.review-groups-link",
    groupStatus: (groupId: string) =>
      `investment.matrix.review-group-status-${groupId}`,
    missing: "investment.matrix.review-missing",
    nextBlank: "investment.matrix.review-next-blank",
    question: (questionId: string) =>
      `investment.matrix.review-question-${questionId}`,
    root: "investment.matrix.review",
    ruleChanged: "investment.matrix.review-rule-changed",
    score: "investment.matrix.review-score",
  },
  screen: "investment.matrix.screen",
  section: "investment.matrix.section",
  templateModal: {
    create: "investment.matrix.template-create",
    group: (key: string) => `investment.matrix.template-group-${key}`,
    root: "investment.matrix.template-modal",
  },
} as const;

export default matrixTestIds;
