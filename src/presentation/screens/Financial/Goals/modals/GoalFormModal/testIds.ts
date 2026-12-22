const goalFormTestIds = {
  addSource: "financial.goals.form.addSource",
  cap: (index: number) => `financial.goals.form.source.${index}.cap`,
  deadline: "financial.goals.form.deadline",
  error: "financial.goals.form.error",
  icon: "financial.goals.form.icon",
  itemDay: "financial.goals.form.itemDay",
  name: "financial.goals.form.name",
  notes: "financial.goals.form.notes",
  origin: "financial.goals.form.origin",
  overlap: "financial.goals.form.overlap",
  owner: "financial.goals.form.owner",
  preview: "financial.goals.form.preview",
  previewToggle: "financial.goals.form.previewToggle",
  removeSource: (index: number) =>
    `financial.goals.form.source.${index}.remove`,
  save: "financial.goals.form.save",
  sheet: "financial.goals.form.sheet",
  source: (index: number) => `financial.goals.form.source.${index}`,
  sourceMode: (index: number) => `financial.goals.form.source.${index}.mode`,
  sources: "financial.goals.form.sources",
  sourceSheet: "financial.goals.form.sourceSheet",
  target: "financial.goals.form.target",
  tint: "financial.goals.form.color",
} as const;

export default goalFormTestIds;
