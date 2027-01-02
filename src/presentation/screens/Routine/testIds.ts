// Spec 173: every id is `routines.<screen>.<element>`; the rail and tab ids follow the navigation convention.
const routineTestIds = {
  // Spec 176: the Split screen (`/routines/balance`); the chips and the suggestions are wrapper views (the kit ids are
  // only prefixes).
  // Spec 184: the "Add tasks from a template" modal (`routines_add_template`).
  addTemplate: {
    cancel: "routines.addTemplate.cancel",
    confirm: "routines.addTemplate.confirm",
    count: "routines.addTemplate.count",
    error: "routines.addTemplate.error",
    existing: "routines.addTemplate.existing",
    pick: (idOrKey: string) => `routines.addTemplate.pick.${idOrKey}`,
    // Spec 185 FR 25: the room badge of a task row.
    room: (index: number) => `routines.addTemplate.room.${index}`,
    screen: "routines.addTemplate.screen",
    task: (index: number) => `routines.addTemplate.task.${index}`,
  },
  balance: {
    empty: "routines.balance.empty",
    // The kit empty state names its action `<id>-action`.
    emptyLink: "routines.balance.empty-action",
    error: "routines.balance.error",
    families: "routines.balance.families",
    family: (id: string) => `routines.balance.family.${id}`,
    loading: "routines.balance.loading",
    member: (userId: string) => `routines.balance.member.${userId}`,
    memberTasks: (userId: string) => `routines.balance.member.${userId}.tasks`,
    readOnly: "routines.balance.readOnly",
    screen: "routines.balance.screen",
    status: "routines.balance.status",
    statusText: "routines.balance.statusText",
    suggestionApply: (taskId: string) =>
      `routines.balance.suggestion.${taskId}.apply`,
    suggestions: "routines.balance.suggestions",
    suggestionsEmpty: "routines.balance.suggestionsEmpty",
    toast: "routines.balance.toast",
    toastUndo: "routines.balance.toast.undo",
    unassigned: "routines.balance.unassigned",
    week: {
      current: "routines.balance.week.current",
      label: "routines.balance.week.label",
      next: "routines.balance.week.next",
      prev: "routines.balance.week.prev",
    },
  },
  // Spec 177: the change-owner modal (`routines_change_owner`).
  changeOwner: {
    cancel: "routines.changeOwner.cancel",
    error: "routines.changeOwner.error",
    member: (userId: string) => `routines.changeOwner.member.${userId}`,
    reason: "routines.changeOwner.reason",
    screen: "routines.changeOwner.screen",
    submit: "routines.changeOwner.submit",
    summary: "routines.changeOwner.summary",
  },
  // Spec 190: the comments modal (`routines_comments`) and the badges that open it. `input` is the MentionInput: its button is
  // `input.mention` and its options `input.option.<userId>`.
  comments: {
    delete: (commentId: string) => `routines.comments.item.${commentId}.delete`,
    // The ConfirmDialog of "Delete comment?": its buttons are `<id>-confirm` and `<id>-cancel`.
    deleteDialog: "routines.comments.deleteDialog",
    edit: (commentId: string) => `routines.comments.item.${commentId}.edit`,
    editInput: "routines.comments.editInput",
    editSave: "routines.comments.editSave",
    empty: "routines.comments.empty",
    error: "routines.comments.error",
    history: "routines.comments.history",
    input: "routines.comments.input",
    item: (commentId: string) => `routines.comments.item.${commentId}`,
    itemRetry: (commentId: string) =>
      `routines.comments.item.${commentId}.retry`,
    markNote: "routines.comments.markNote",
    modal: "routines.comments.modal",
    offline: "routines.comments.offline",
    pushHint: "routines.comments.pushHint",
    readOnly: "routines.comments.readOnly",
    retry: "routines.comments.retry",
    send: "routines.comments.send",
  },
  detail: {
    // Spec 179: the turn alert of a task on the routine detail.
    alert: (taskId: string) => `routines.detail.task.${taskId}.alert`,
    // Spec 182: "View history" on an archived row.
    archivedHistory: (taskId: string) =>
      `routines.detail.archived.${taskId}.history`,
    archivedRow: "routines.detail.archived-row",
    archivedTask: (id: string) => `routines.detail.archived-task.${id}`,
    back: "routines.detail.back",
    banner: "routines.detail.banner",
    deleteArchive: "routines.detail.delete-archive",
    deleteComments: "routines.detail.delete-comments",
    deleteConfirm: "routines.detail.delete-confirm",
    // Spec 187: the line "N expenses will stay in Finances without a routine" of the delete confirmation.
    deleteLinkedExpenses: "routines.detail.delete-linked-expenses",
    edit: "routines.detail.edit",
    empty: "routines.detail.empty",
    error: "routines.detail.error",
    // Spec 188: the planned value chip of a task row.
    expensePlanChip: (taskId: string) =>
      `routines.detail.task.${taskId}.expensePlanChip`,
    loading: "routines.detail.loading",
    menu: "routines.detail.menu",
    menuAddTemplate: "routines.detail.menu-add-template",
    menuArchive: "routines.detail.menu-archive",
    menuDelete: "routines.detail.menu-delete",
    menuMove: "routines.detail.menu-move",
    menuReactivate: "routines.detail.menu-reactivate",
    menuSaveTemplate: "routines.detail.menu-save-template",
    newTask: "routines.detail.new-task",
    // Spec 180: the bell that opens the routine notices modal.
    notices: "routines.detail.notices",
    overflow: "routines.detail.overflow",
    // Spec 182: the 30 day rate chip of a task row.
    rate: (taskId: string) => `routines.detail.task.${taskId}.rate`,
    reactivateTask: (id: string) => `routines.detail.reactivate-task.${id}`,
    // Spec 185: the room filter chips of the routine detail (a wrapper view per chip: the kit ids are only prefixes).
    roomFilter: "routines.detail.roomFilter",
    roomFilterChip: (roomIdOrAllOrNone: string) =>
      `routines.detail.roomFilter.${roomIdOrAllOrNone}`,
    screen: "routines.detail.screen",
    // Spec 186: the stock chip and badge of a link and the mode label of a task (`stockChip` is the chip, its text is
    // asserted apart from the id).
    stockBadge: (taskId: string, itemId: string) =>
      `routines.detail.stockBadge.${taskId}.${itemId}`,
    stockChip: (taskId: string, itemId: string) =>
      `routines.detail.stockChip.${taskId}.${itemId}`,
    stockMode: (taskId: string) => `routines.detail.stockMode.${taskId}`,
    // Spec 182: the streak chip of a task row.
    streak: (taskId: string) => `routines.detail.task.${taskId}.streak`,
    // Spec 187: the Tasks | Expenses tabs of the detail.
    tab: {
      expenses: "routines.detail.tab.expenses",
      tasks: "routines.detail.tab.tasks",
    },
    tabs: "routines.detail.tabs",
    // Spec 182: the overflow menu of a task row and its entries.
    taskMenu: (taskId: string) => `routines.detail.task.${taskId}.menu`,
    taskMenuEdit: (taskId: string) =>
      `routines.detail.task.${taskId}.menu.edit`,
    taskMenuHistory: (taskId: string) =>
      `routines.detail.task.${taskId}.menu.history`,
    taskMenuTurns: (taskId: string) =>
      `routines.detail.task.${taskId}.menu.turns`,
    taskRow: (id: string) => `routines.detail.task.${id}`,
    title: "routines.detail.title",
    // Spec 184: the one-shot message after a routine is created from a template or tasks are added.
    toast: "routines.detail.toast",
    turn: (taskId: string) => `routines.detail.task.${taskId}.turn`,
    turns: (taskId: string) => `routines.detail.task.${taskId}.turns`,
    turnsRow: (taskId: string, date: string) =>
      `routines.detail.task.${taskId}.turns.${date}`,
    weight: (taskId: string) => `routines.detail.task.${taskId}.weight`,
  },
  // Spec 187: the Expenses tab of the routine detail. `scope` and `monthOption` take the enum value / `YYYY-MM`; the
  // wrappers (not the kit parts) carry the ids, the value texts keep `.value` ids.
  // Spec 188: the dialog of an undo refused because the expense is paid (ids follow the spec text, `routines.expensePlan.*`).
  expensePlan: {
    undoPaid: "routines.expensePlan.undoPaid",
    undoPaidClose: "routines.expensePlan.undoPaid.close",
    undoPaidOpen: "routines.expensePlan.undoPaid.open",
  },
  expenses: {
    changeTask: {
      cancel: "routines.expenses.changeTask.cancel",
      confirm: "routines.expenses.changeTask.confirm",
      dialog: "routines.expenses.changeTask.dialog",
      select: "routines.expenses.changeTask.select",
    },
    // The kit empty state names its action `<id>-action`.
    empty: "routines.expenses.empty",
    emptyLink: "routines.expenses.empty-action",
    error: "routines.expenses.error",
    hint: "routines.expenses.hint",
    link: "routines.expenses.link",
    loadMore: "routines.expenses.loadMore",
    menu: {
      changeTask: "routines.expenses.menu.changeTask",
      open: "routines.expenses.menu.open",
      unlink: "routines.expenses.menu.unlink",
    },
    month: "routines.expenses.month",
    monthBars: "routines.expenses.monthBars",
    monthOption: (month: string) => `routines.expenses.monthOption.${month}`,
    panel: "routines.expenses.panel",
    row: (rowId: string) => `routines.expenses.row.${rowId}`,
    rowMenu: (rowId: string) => `routines.expenses.row.${rowId}.menu`,
    rowPlanned: (rowId: string) => `routines.expenses.row.${rowId}.planned`,
    rowTask: (rowId: string) => `routines.expenses.row.${rowId}.task`,
    rowUnlink: (rowId: string) => `routines.expenses.row.${rowId}.unlink`,
    scope: {
      cancel: "routines.expenses.scope.cancel",
      confirm: "routines.expenses.scope.confirm",
      dialog: "routines.expenses.scope.dialog",
      option: (scope: string) => `routines.expenses.scope.${scope}`,
    },
    taskBars: "routines.expenses.taskBars",
    total: {
      last12: "routines.expenses.total.last12",
      last12Value: "routines.expenses.total.last12.value",
      missing: "routines.expenses.total.missing",
      month: "routines.expenses.total.month",
      monthValue: "routines.expenses.total.month.value",
      planned: "routines.expenses.total.planned",
      plannedValue: "routines.expenses.total.planned.value",
      stock: "routines.expenses.total.stock",
      stockValue: "routines.expenses.total.stock.value",
    },
  },
  form: {
    cancel: "routines.form.cancel",
    description: "routines.form.description",
    error: "routines.form.error",
    icon: (name: string) => `routines.form.icon.${name}`,
    iconSearch: "routines.form.icon-search",
    name: "routines.form.name",
    owner: "routines.form.owner",
    preview: "routines.form.preview",
    save: "routines.form.save",
    // The kit appends `-swatch-<hex>` to the group id.
    swatch: (hex: string) => `routines.form.swatches-swatch-${hex}`,
    swatches: "routines.form.swatches",
  },
  // Spec 182: the task history screen (`/routines/tasks/:taskId/history`); the period chips sit in a wrapper view (the kit
  // ids are only prefixes) and the tile values carry the id on the text.
  // Spec 191: the entries modal / sheet of a goal day (`routines_goal_entries`).
  goal: {
    modal: "routines.goal.modal",
    modalAmount: "routines.goal.modal.amount",
    modalChip: (index: number) => `routines.goal.modal.chip.${index}`,
    modalDay: (date: string) => `routines.goal.modal.day.${date}`,
    modalEntryDelete: (entryId: string) =>
      `routines.goal.modal.entry.${entryId}.delete`,
    modalError: "routines.goal.modal.error",
    modalSubmit: "routines.goal.modal.submit",
    modalTotal: "routines.goal.modal.total",
  },
  history: {
    archived: "routines.history.archived",
    back: "routines.history.back",
    calendar: "routines.history.calendar",
    calendarGrid: "routines.history.calendar.grid",
    counts: "routines.history.counts",
    covered: "routines.history.covered",
    day: (date: string) => `routines.history.day.${date}`,
    dayClose: "routines.history.dayDetail.close",
    dayComment: (commentId: string) =>
      `routines.history.dayDetail.comment.${commentId}`,
    dayComments: (date: string) => `routines.history.day.${date}.comments`,
    dayCommentsAll: "routines.history.dayDetail.commentsAll",
    dayCommentsOpen: "routines.history.dayDetail.commentsOpen",
    dayDetail: "routines.history.dayDetail",
    dayEditNote: "routines.history.dayDetail.editNote",
    // Spec 191: the entries of a goal day in the day detail.
    dayGoalEntries: "routines.history.dayDetail.goalEntries",
    dayMarkDone: "routines.history.dayDetail.markDone",
    dayMarkNote: "routines.history.dayDetail.markNote",
    daySkip: "routines.history.dayDetail.skip",
    dayUndo: "routines.history.dayDetail.undo",
    doer: (userId: string) => `routines.history.doer.${userId}`,
    doers: "routines.history.doers",
    edit: "routines.history.edit",
    empty: "routines.history.empty",
    error: "routines.history.error",
    goalChart: "routines.history.goalChart",
    // Spec 185: the late line and the note of a day of the history.
    late: (day: string) => `routines.history.late.${day}`,
    legend: "routines.history.legend",
    loading: "routines.history.loading",
    monthNext: "routines.history.month.next",
    monthPrev: "routines.history.month.prev",
    monthTitle: "routines.history.month.title",
    note: (day: string) => `routines.history.note.${day}`,
    onceStatus: "routines.history.onceStatus",
    period: (key: string) => `routines.history.period.${key}`,
    periods: "routines.history.periods",
    rate: "routines.history.rate",
    readOnly: "routines.history.readOnly",
    record: "routines.history.record",
    rule: "routines.history.rule",
    scheduleNotice: "routines.history.scheduleNotice",
    screen: "routines.history.screen",
    streak: "routines.history.streak",
    title: "routines.history.title",
    // Spec 186 FR 18: the stock toast of a mark made from this screen (and its Undo).
    toast: "routines.history.toast",
    toastUndo: "routines.history.toast-undo",
  },
  // Spec 187: the "Link expenses" modal (`routines_link_expenses`); `candidate` takes the group id.
  linkExpenses: {
    all: "routines.linkExpenses.all",
    cancel: "routines.linkExpenses.cancel",
    candidate: (groupId: string) =>
      `routines.linkExpenses.candidate.${groupId}`,
    candidateLinked: (groupId: string) =>
      `routines.linkExpenses.candidate.${groupId}.linked`,
    confirm: "routines.linkExpenses.confirm",
    count: "routines.linkExpenses.count",
    empty: "routines.linkExpenses.empty",
    error: "routines.linkExpenses.error",
    loadMore: "routines.linkExpenses.loadMore",
    note: "routines.linkExpenses.note",
    period: "routines.linkExpenses.period",
    refused: (groupId: string) => `routines.linkExpenses.refused.${groupId}`,
    screen: "routines.linkExpenses.screen",
    search: "routines.linkExpenses.search",
    submitError: "routines.linkExpenses.submit-error",
    suggestions: "routines.linkExpenses.suggestions",
    task: "routines.linkExpenses.task",
    total: "routines.linkExpenses.total",
  },
  list: {
    archivedLink: "routines.list.archived-link",
    card: (id: string) => `routines.list.card.${id}`,
    cardDelete: (id: string) => `routines.list.card-delete.${id}`,
    cardReactivate: (id: string) => `routines.list.card-reactivate.${id}`,
    chipAll: "routines.list.chip-all",
    chipOwner: (id: string) => `routines.list.chip.${id}`,
    chipPersonal: "routines.list.chip-personal",
    chips: "routines.list.chips",
    empty: "routines.list.empty",
    // Spec 184: the five group tiles, "Create from scratch" and "See all templates" of the empty state, and the header button.
    emptyGroup: (group: string) => `routines.list.emptyGroup.${group}`,
    emptyScratch: "routines.list.emptyScratch",
    emptyTemplates: "routines.list.emptyTemplates",
    error: "routines.list.error",
    loading: "routines.list.loading",
    loadMore: "routines.list.load-more",
    new: "routines.list.new",
    readOnlyBadge: "routines.list.read-only-badge",
    screen: "routines.list.screen",
    templates: "routines.list.templates",
  },
  // Spec 185: the Maintenance screen (`/routines/maintenance`); the room and owner chips are wrapper views (the kit
  // ids are only prefixes).
  maintenance: {
    count: (section: string) => `routines.maintenance.count.${section}`,
    empty: "routines.maintenance.empty",
    // The kit empty state names its actions `<id>-action`.
    emptyNew: "routines.maintenance.emptyNew",
    emptyTemplate: "routines.maintenance.emptyTemplate",
    error: "routines.maintenance.error",
    last: (taskId: string) => `routines.maintenance.last.${taskId}`,
    list: "routines.maintenance.list",
    loading: "routines.maintenance.loading",
    markDone: (taskId: string) => `routines.maintenance.markDone.${taskId}`,
    menu: (taskId: string) => `routines.maintenance.menu.${taskId}`,
    menuEdit: (taskId: string) => `routines.maintenance.menuEdit.${taskId}`,
    menuHistory: (taskId: string) =>
      `routines.maintenance.menuHistory.${taskId}`,
    menuRoutine: (taskId: string) =>
      `routines.maintenance.menuRoutine.${taskId}`,
    menuSkip: (taskId: string) => `routines.maintenance.menuSkip.${taskId}`,
    new: "routines.maintenance.new",
    // The "New maintenance" picker sheet (`maintenanceNew` frame).
    newContinue: "routines.maintenance.newContinue",
    newCreate: "routines.maintenance.newCreate",
    newEmpty: "routines.maintenance.newEmpty",
    newRoutine: "routines.maintenance.newRoutine",
    newSheet: "routines.maintenance.newSheet",
    newTemplate: "routines.maintenance.newTemplate",
    next: (taskId: string) => `routines.maintenance.next.${taskId}`,
    ownerChip: (ownerId: string) => `routines.maintenance.ownerChip.${ownerId}`,
    ownerChips: "routines.maintenance.ownerChips",
    readOnly: "routines.maintenance.readOnly",
    roomChip: (roomIdOrAllOrNone: string) =>
      `routines.maintenance.roomChip.${roomIdOrAllOrNone}`,
    roomChips: "routines.maintenance.roomChips",
    rooms: "routines.maintenance.rooms",
    row: (taskId: string) => `routines.maintenance.row.${taskId}`,
    screen: "routines.maintenance.screen",
    section: (section: string) => `routines.maintenance.section.${section}`,
    // Spec 186: the stock chip and badge of a link and the mode label of a task.
    stockBadge: (taskId: string, itemId: string) =>
      `routines.maintenance.stockBadge.${taskId}.${itemId}`,
    stockChip: (taskId: string, itemId: string) =>
      `routines.maintenance.stockChip.${taskId}.${itemId}`,
    stockMode: (taskId: string) => `routines.maintenance.stockMode.${taskId}`,
  },
  markBy: {
    cancel: "routines.markBy.cancel",
    comment: "routines.markBy.comment",
    error: "routines.markBy.error",
    option: (userId: string) => `routines.markBy.option.${userId}`,
    screen: "routines.markBy.screen",
    submit: "routines.markBy.submit",
  },
  // Spec 185: the Mark done modal (`routines_mark_done`).
  markDone: {
    cancel: "routines.markDone.cancel",
    confirm: "routines.markDone.confirm",
    doneBy: "routines.markDone.doneBy",
    doneOn: "routines.markDone.doneOn",
    error: "routines.markDone.error",
    next: "routines.markDone.next",
    note: "routines.markDone.note",
    screen: "routines.markDone.screen",
  },
  // Spec 186: the ask modal `routines_mark_stock` (an `ASK` task marked done).
  markSheet: {
    cancel: "routines.markSheet.cancel",
    confirm: "routines.markSheet.confirm",
    error: "routines.markSheet.error",
    screen: "routines.markSheet.screen",
    stock: {
      badge: (itemId: string) => `routines.markSheet.stock.${itemId}.badge`,
      quantity: (itemId: string) =>
        `routines.markSheet.stock.${itemId}.quantity`,
      skip: (itemId: string) => `routines.markSheet.stock.${itemId}.skip`,
    },
  },
  move: {
    commentsVisible: "routines.move.commentsVisible",
    confirm: "routines.move.confirm",
    family: (id: string) => `routines.move.family.${id}`,
    sheet: "routines.move.sheet",
    // Spec 186 FR 24: "stock items are matched by name" (the picker and the confirmation).
    stockNote: "routines.move.stockNote",
  },
  // Spec 186: the links dropped on the move to a family (`stockCleared`, one line per task).
  moveToFamily: {
    stockCleared: (taskId: string) =>
      `routines.moveToFamily.stockCleared.${taskId}`,
    stockClearedPanel: "routines.moveToFamily.stockClearedPanel",
  },
  nav: {
    // Spec 185: the "Maintenance" rail item and its danger pill.
    menuMaintenanceBadge: "routines.menu.maintenance.badge",
    // Spec 179: the danger pill of the "Today" rail item (the viewer's own overdue).
    // Spec 189 FR 22: the pill of the "Points" rail item (the requests the viewer can answer).
    menuPointsBadge: "routines.menu.points.badge",
    menuTodayBadge: "routines.menu.today.badge",
    railItem: "navigation-rail-routines-routines",
    railItemBalance: "navigation-rail-routines-balance",
    railItemMaintenance: "navigation-rail-routines-maintenance",
    railItemPoints: "navigation-rail-routines-points",
    railItemSummary: "navigation-rail-routines-summary",
    railItemToday: "navigation-rail-routines-today",
    railItemWeek: "navigation-rail-routines-week",
    tab: "tab-routines",
  },
  // Spec 179: the Overdue screen (`/routines/overdue`); the chips are a wrapper view (the kit ids are only prefixes).
  // Spec 180: the "Routine notices" modal (`routines_notices`); the chips are a wrapper view (the pill ids below).
  // Spec 184: the "New routine" modal (`routines_new`), choose step.
  newRoutine: {
    back: "routines.new.back",
    group: (key: string) => `routines.new.group.${key}`,
    list: "routines.new.list",
    scratch: "routines.new.scratch",
    screen: "routines.new.screen",
    use: (idOrKey: string) => `routines.new.use.${idOrKey}`,
  },
  notices: {
    chip: (type: string) => `routines.notices.chip.${type}`,
    chips: "routines.notices.chips",
    // The close button of the dialog frame is `<screen id>-close`.
    close: "routines.notices.screen-close",
    empty: "routines.notices.empty",
    error: "routines.notices.error",
    foot: "routines.notices.foot",
    loading: "routines.notices.loading",
    mute: "routines.notices.mute",
    muted: "routines.notices.muted",
    muteHint: "routines.notices.muteHint",
    row: (taskId: string, date: string) =>
      `routines.notices.row.${taskId}.${date}`,
    rowReason: (taskId: string, date: string) =>
      `routines.notices.row.${taskId}.${date}-sub`,
    screen: "routines.notices.screen",
    settingsLink: "routines.notices.settingsLink",
    tz: "routines.notices.tz",
    upcoming: "routines.notices.upcoming",
  },
  // Spec 182: the "View task history" entry the occurrence menu of Today, Week and Overdue share.
  occurrenceMenu: {
    history: "routines.occurrenceMenu.history",
    // Spec 185 FR 22: "Mark done with a note" opens the Mark done dialog.
    markNote: "routines.occurrenceMenu.markNote",
  },
  overdue: {
    alert: (taskId: string, userId: string) =>
      `routines.overdue.alert.${taskId}.${userId}`,
    alertOpen: (taskId: string, userId: string) =>
      `routines.overdue.alert.${taskId}.${userId}.open`,
    alertWeek: (taskId: string, userId: string) =>
      `routines.overdue.alert.${taskId}.${userId}.week`,
    back: "routines.overdue.back",
    chip: (key: string) => `routines.overdue.chip.${key}`,
    chips: "routines.overdue.chips",
    empty: "routines.overdue.empty",
    error: "routines.overdue.error",
    // Spec 188: the planned value chip of a row.
    expensePlanChip: (taskId: string, dueDate: string) =>
      `routines.overdue.row.${taskId}.${dueDate}.expensePlanChip`,
    filter: "routines.overdue.filter.routines",
    filterOption: (routineId: string) => `routines.overdue.filter.${routineId}`,
    group: (key: string) => `routines.overdue.group.${key}`,
    item: (taskId: string, dueDate: string) =>
      `routines.overdue.item.${taskId}.${dueDate}`,
    itemComments: (taskId: string, dueDate: string) =>
      `routines.overdue.item.${taskId}.${dueDate}.comments`,
    itemDoNow: (taskId: string, dueDate: string) =>
      `routines.overdue.item.${taskId}.${dueDate}.doNow`,
    itemMenu: (taskId: string, dueDate: string) =>
      `routines.overdue.item.${taskId}.${dueDate}.menu`,
    itemSkip: (taskId: string, dueDate: string) =>
      `routines.overdue.item.${taskId}.${dueDate}.skip`,
    loading: "routines.overdue.loading",
    missedComments: (taskId: string, dueDate: string) =>
      `routines.overdue.missed.${taskId}.${dueDate}.comments`,
    missedItem: (taskId: string, dueDate: string) =>
      `routines.overdue.missed.${taskId}.${dueDate}`,
    missedMarkDone: (taskId: string, dueDate: string) =>
      `routines.overdue.missed.${taskId}.${dueDate}.markDone`,
    missedSkip: (taskId: string, dueDate: string) =>
      `routines.overdue.missed.${taskId}.${dueDate}.skip`,
    missedSkipAll: (taskId: string) =>
      `routines.overdue.missed.${taskId}.skipAll`,
    missedToggle: "routines.overdue.missed.toggle",
    owner: (id: string) => `routines.overdue.owner.${id}`,
    ownerAll: "routines.overdue.owner-all",
    owners: "routines.overdue.owners",
    // Spec 189 FR 23: "N pts" of a late family task.
    rowPoints: (taskId: string, dueDate: string) =>
      `routines.overdue.row.${taskId}.${dueDate}.points`,
    rule: "routines.overdue.rule",
    screen: "routines.overdue.screen",
    // Spec 186: the stock chip and badge of a link and the mode label of a task (`stockChip` is the chip, its text is
    // asserted apart from the id).
    stockBadge: (taskId: string, itemId: string) =>
      `routines.overdue.stockBadge.${taskId}.${itemId}`,
    stockChip: (taskId: string, itemId: string) =>
      `routines.overdue.stockChip.${taskId}.${itemId}`,
    stockMode: (taskId: string) => `routines.overdue.stockMode.${taskId}`,
    toast: "routines.overdue.toast",
    toastUndo: "routines.overdue.toast.undo",
  },
  // Spec 183: the person occurrences modal (`routines_person_report`); the filter chips sit in a wrapper view (the kit ids
  // are only prefixes) and the figures carry the id on the text. The close button of the frame is `<modal id>-close`.
  personReport: {
    close: "routines.personReport.modal-close",
    counts: "routines.personReport.counts",
    covering: "routines.personReport.covering",
    coveringBy: "routines.personReport.coveringBy",
    done: "routines.personReport.done",
    empty: "routines.personReport.empty",
    error: "routines.personReport.error",
    filter: (filter: string) => `routines.personReport.filter.${filter}`,
    filters: "routines.personReport.filters",
    item: (taskId: string, dueDate: string) =>
      `routines.personReport.item.${taskId}.${dueDate}`,
    loading: "routines.personReport.loading",
    missed: "routines.personReport.missed",
    modal: "routines.personReport.modal",
    rate: "routines.personReport.rate",
    skipped: "routines.personReport.skipped",
    truncated: "routines.personReport.truncated",
  },
  // Spec 184: the review step of "New routine"; the owner chips sit in a wrapper view (the kit ids are only prefixes) and the
  // task rows carry the name on `<id>-name` and the weight on `<id>-weight`.
  // Spec 189: the Points section (`/routines/points`), its ledger screen and its four modals (the spec writes `routine.points.*`,
  // the module convention is `routines.points.*`); the chips are a wrapper view.
  points: {
    balances: "routines.points.balances",
    enable: "routines.points.enable",
    error: "routines.points.error",
    families: "routines.points.families",
    family: (familyId: string) => `routines.points.family.${familyId}`,
    goal: "routines.points.goal",
    goalEdit: "routines.points.goal.edit",
    goalModal: {
      cancel: "routines.points.goalModal.cancel",
      error: "routines.points.goalModal.error",
      points: "routines.points.goalModal.points",
      remove: "routines.points.goalModal.remove",
      reward: "routines.points.goalModal.reward",
      save: "routines.points.goalModal.save",
      screen: "routines.points.goalModal.screen",
    },
    intro: "routines.points.intro",
    ledger: "routines.points.ledger",
    ledgerEmpty: "routines.points.ledger.empty",
    ledgerLink: "routines.points.ledger.link",
    ledgerMonth: "routines.points.ledger.month",
    ledgerMonthNext: "routines.points.ledger.month.next",
    ledgerMonthPrev: "routines.points.ledger.month.prev",
    ledgerMore: "routines.points.ledger.more",
    ledgerScreen: "routines.points.ledger.screen",
    loading: "routines.points.loading",
    member: (userId: string) => `routines.points.member.${userId}`,
    readOnly: "routines.points.readOnly",
    redeemModal: {
      cancel: "routines.points.redeemModal.cancel",
      confirm: "routines.points.redeemModal.confirm",
      error: "routines.points.redeemModal.error",
      note: "routines.points.redeemModal.note",
      screen: "routines.points.redeemModal.screen",
    },
    request: (requestId: string) => `routines.points.request.${requestId}`,
    requestCancel: (requestId: string) =>
      `routines.points.request.${requestId}.cancel`,
    requestConfirm: (requestId: string) =>
      `routines.points.request.${requestId}.confirm`,
    requestRefuse: (requestId: string) =>
      `routines.points.request.${requestId}.refuse`,
    requests: "routines.points.requests",
    requestsEmpty: "routines.points.requests.empty",
    reward: (rewardId: string) => `routines.points.reward.${rewardId}`,
    rewardEdit: (rewardId: string) => `routines.points.reward.${rewardId}.edit`,
    rewardModal: {
      archive: "routines.points.rewardModal.archive",
      cancel: "routines.points.rewardModal.cancel",
      description: "routines.points.rewardModal.description",
      error: "routines.points.rewardModal.error",
      name: "routines.points.rewardModal.name",
      points: "routines.points.rewardModal.points",
      save: "routines.points.rewardModal.save",
      screen: "routines.points.rewardModal.screen",
    },
    rewardNew: "routines.points.reward.new",
    rewardRedeem: (rewardId: string) =>
      `routines.points.reward.${rewardId}.redeem`,
    rewards: "routines.points.rewards",
    screen: "routines.points.screen",
    settings: "routines.points.settings",
    settingsModal: {
      close: "routines.points.settingsModal.close",
      error: "routines.points.settingsModal.error",
      screen: "routines.points.settingsModal.screen",
    },
    settingsSwitch: (familyId: string) =>
      `routines.points.settings.switch.${familyId}`,
  },
  review: {
    adjust: (index: number) => `routines.review.adjust.${index}`,
    adjustPanel: (index: number) => `routines.review.adjustPanel.${index}`,
    count: "routines.review.count",
    create: "routines.review.create",
    description: "routines.review.description",
    error: "routines.review.error",
    icon: "routines.review.icon",
    iconChange: "routines.review.iconChange",
    name: "routines.review.name",
    owner: "routines.review.owner",
    ownerChip: (ownerId: string) => `routines.review.owner.${ownerId}`,
    // Spec 185 FR 25: the room badge of a task row.
    room: (index: number) => `routines.review.room.${index}`,
    screen: "routines.review.screen",
    swatches: "routines.review.swatches",
    task: (index: number) => `routines.review.task.${index}`,
    taskName: (index: number) => `routines.review.task.${index}-name`,
    taskWeight: (index: number) => `routines.review.task.${index}-weight`,
  },
  // Spec 185: the Rooms modal (`routines_rooms`); the colors, the owner chips and the rows are wrapper views.
  rooms: {
    cancelEdit: "routines.rooms.cancelEdit",
    close: "routines.rooms.close",
    count: (roomId: string) => `routines.rooms.count.${roomId}`,
    delete: (roomId: string) => `routines.rooms.delete.${roomId}`,
    deleteConfirm: "routines.rooms.deleteConfirm",
    deleteConfirmCancel: "routines.rooms.deleteConfirm-cancel",
    deleteConfirmConfirm: "routines.rooms.deleteConfirm-confirm",
    edit: (roomId: string) => `routines.rooms.edit.${roomId}`,
    empty: "routines.rooms.empty",
    form: "routines.rooms.form",
    // A refusal that is not about the name (the room limit has its own id).
    formError: "routines.rooms.formError",
    formTitle: "routines.rooms.formTitle",
    icon: "routines.rooms.icon",
    limit: "routines.rooms.limit",
    list: "routines.rooms.list",
    moveDown: (roomId: string) => `routines.rooms.move.${roomId}.down`,
    moveUp: (roomId: string) => `routines.rooms.move.${roomId}.up`,
    name: "routines.rooms.name",
    nameError: "routines.rooms.nameError",
    // The "New room" button of the phone sheet (the wide dialog always shows the form).
    new: "routines.rooms.new",
    owner: (ownerId: string) => `routines.rooms.owner.${ownerId}`,
    // The wrapper view of the owner chips (the kit ids are only prefixes).
    ownerChips: "routines.rooms.owners",
    row: (roomId: string) => `routines.rooms.row.${roomId}`,
    screen: "routines.rooms.screen",
    submit: "routines.rooms.submit",
    swatch: (hex: string) => `routines.rooms.color.${hex}`,
  },
  // Spec 184: the "Save as template" modal (`routines_save_template`).
  saveTemplate: {
    cancel: "routines.saveTemplate.cancel",
    confirm: "routines.saveTemplate.confirm",
    description: "routines.saveTemplate.description",
    error: "routines.saveTemplate.error",
    mode: (mode: string) => `routines.saveTemplate.mode.${mode}`,
    name: "routines.saveTemplate.name",
    owner: "routines.saveTemplate.owner",
    ownerChip: (ownerId: string) => `routines.saveTemplate.owner.${ownerId}`,
    screen: "routines.saveTemplate.screen",
    target: "routines.saveTemplate.target",
    tasks: "routines.saveTemplate.tasks",
    warning: "routines.saveTemplate.warning",
  },
  skip: {
    cancel: "routines.skip.cancel",
    chip: (key: string) => `routines.skip.chip.${key}`,
    chips: "routines.skip.chips",
    comment: "routines.skip.comment",
    counter: "routines.skip.counter",
    error: "routines.skip.error",
    screen: "routines.skip.screen",
    submit: "routines.skip.submit",
    text: "routines.skip.text",
  },
  // Spec 177: the request modal (`routines_swap_request`); the targets are a wrapper view, each chip has its own id.
  // Spec 179: the "Skip all of this task" modal (`routines_skip_all`); the reason chips are a wrapper view plus one
  // pressable per chip.
  skipAll: {
    cancel: "routines.skipAll.cancel",
    close: "routines.skipAll.close",
    confirm: "routines.skipAll.confirm",
    date: (dueDate: string) => `routines.skipAll.date.${dueDate}`,
    error: "routines.skipAll.error",
    modal: "routines.skipAll.modal",
    note: "routines.skipAll.note",
    reason: "routines.skipAll.reason",
    reasonChip: (key: string) => `routines.skipAll.reason.${key}`,
  },
  // Spec 183: the Summary screen (`/routines/summary`); the owner chips and the kind switch sit in wrapper views (the kit
  // ids are only prefixes) and every figure carries the id on its text node (a tile exposes `<id>`, `<id>-title` and
  // `<id>-caption`).
  summary: {
    chart: "routines.summary.chart",
    empty: "routines.summary.empty",
    emptyLink: "routines.summary.empty-action",
    error: "routines.summary.error",
    highlightsAlerts: "routines.summary.highlights.alerts",
    highlightsAlertsEmpty: "routines.summary.highlights.alerts.empty",
    highlightsMostMissed: "routines.summary.highlights.mostMissed",
    highlightsStreaks: "routines.summary.highlights.streaks",
    kind: (kind: string) => `routines.summary.kind.${kind}`,
    kinds: "routines.summary.kinds",
    loading: "routines.summary.loading",
    nothingClosed: "routines.summary.nothingClosed",
    overviewDone: "routines.summary.overview.done",
    overviewMissed: "routines.summary.overview.missed",
    overviewRate: "routines.summary.overview.rate",
    overviewSkipped: "routines.summary.overview.skipped",
    owner: (key: string) => `routines.summary.owner.${key}`,
    owners: "routines.summary.owners",
    periodNext: "routines.summary.period.next",
    periodPrev: "routines.summary.period.prev",
    periodSubtitle: "routines.summary.period.subtitle",
    periodTitle: "routines.summary.period.title",
    person: (key: string) => `routines.summary.person.${key}`,
    personCovered: (key: string) => `routines.summary.person.${key}.covered`,
    personCoveredBy: (key: string) =>
      `routines.summary.person.${key}.coveredBy`,
    personDone: (key: string) => `routines.summary.person.${key}.done`,
    personLoad: (key: string) => `routines.summary.person.${key}.load`,
    personMissed: (key: string) => `routines.summary.person.${key}.missed`,
    personRate: (key: string) => `routines.summary.person.${key}.rate`,
    personSkipped: (key: string) => `routines.summary.person.${key}.skipped`,
    routine: (id: string) => `routines.summary.routine.${id}`,
    screen: "routines.summary.screen",
    unowned: "routines.summary.unowned",
  },
  swapModal: {
    cancel: "routines.swapModal.cancel",
    empty: "routines.swapModal.empty",
    error: "routines.swapModal.error",
    kind: (kind: string) => `routines.swapModal.kind.${kind}`,
    note: "routines.swapModal.note",
    option: (taskId: string, dueDate: string) =>
      `routines.swapModal.option.${taskId}.${dueDate}`,
    options: "routines.swapModal.options",
    screen: "routines.swapModal.screen",
    send: "routines.swapModal.send",
    summary: "routines.swapModal.summary",
    target: (id: string) => `routines.swapModal.target.${id}`,
    targets: "routines.swapModal.targets",
  },
  task: {
    archive: "routines.task.archive",
    assignee: (userId: string) => `routines.task.assignee.${userId}`,
    cancel: "routines.task.cancel",
    delete: "routines.task.delete",
    deleteComments: "routines.task.delete-comments",
    deleteConfirm: "routines.task.delete-confirm",
    // Spec 187: the line "N expenses stay on the routine without a task" of the delete confirmation.
    deleteLinkedExpenses: "routines.task.delete-linked-expenses",
    end: "routines.task.end",
    error: "routines.task.error",
    frequencyDaily: "routines.task.frequency-daily",
    frequencyEvery: "routines.task.frequency-every",
    frequencyOnce: "routines.task.frequency-once",
    frequencyTimesPerWeek: "routines.task.frequency-times-per-week",
    frequencyWeekdays: "routines.task.frequency-weekdays",
    interval: "routines.task.interval",
    name: "routines.task.name",
    next: "routines.task.next",
    note: "routines.task.note",
    onceDate: "routines.task.once-date",
    options: "routines.task.options",
    period: (period: string) => `routines.task.period.${period}`,
    save: "routines.task.save",
    scheduleLine: "routines.task.schedule-line",
    start: "routines.task.start",
    summary: "routines.task.summary",
    time: "routines.task.time",
    timeAny: "routines.task.time-any",
    timeExact: "routines.task.time-exact",
    timePeriod: "routines.task.time-period",
    times: "routines.task.times",
    unit: "routines.task.unit",
    weekday: (day: number) => `routines.task.weekday.${day}`,
    weeks: "routines.task.weeks",
  },
  // Spec 175: the rotation block of the task form (ids follow the spec text, `routines.taskForm.*`).
  taskForm: {
    assignMode: "routines.taskForm.assignMode",
    assignModeOption: (mode: string) => `routines.taskForm.assignMode.${mode}`,
    // Spec 188: the "Recurring expense" card of the task form.
    expensePlan: "routines.taskForm.expensePlan",
    expensePlanCategory: "routines.taskForm.expensePlan.category",
    expensePlanDescription: "routines.taskForm.expensePlan.description",
    expensePlanEnded: "routines.taskForm.expensePlan.ended",
    expensePlanError: "routines.taskForm.expensePlan.error",
    expensePlanNewPlan: "routines.taskForm.expensePlan.newPlan",
    expensePlanPreview: "routines.taskForm.expensePlan.preview",
    expensePlanSource: "routines.taskForm.expensePlan.source",
    expensePlanSwitch: "routines.taskForm.expensePlan.switch",
    expensePlanValue: "routines.taskForm.expensePlan.value",
    fromLastDone: "routines.taskForm.fromLastDone",
    // Spec 191: the quantity goal block of the task form.
    goalAmount: "routines.taskForm.goal.amount",
    goalChangeHint: "routines.taskForm.goal.changeHint",
    goalStep: "routines.taskForm.goal.step",
    goalSwitch: "routines.taskForm.goal.switch",
    goalUnit: (unit: string) => `routines.taskForm.goal.unit.${unit}`,
    goalUnitLabel: "routines.taskForm.goal.unitLabel",
    lastDoneBefore: "routines.taskForm.lastDoneBefore",
    load: "routines.taskForm.load",
    loadNote: "routines.taskForm.load.note",
    loadPoints: "routines.taskForm.load.points",
    maintenance: "routines.taskForm.maintenance",
    maintenanceAuto: "routines.taskForm.maintenance.auto",
    manageRooms: "routines.taskForm.manageRooms",
    preview: "routines.taskForm.preview",
    previewHint: "routines.taskForm.preview.hint",
    room: "routines.taskForm.room",
    roomOption: (roomIdOrNone: string) =>
      `routines.taskForm.room.${roomIdOrNone}`,
    rotation: {
      add: (userId: string) => `routines.taskForm.rotation.add.${userId}`,
      error: "routines.taskForm.rotation.error",
      member: (userId: string) => `routines.taskForm.rotation.member.${userId}`,
      memberDown: (userId: string) =>
        `routines.taskForm.rotation.member.${userId}.down`,
      memberRemove: (userId: string) =>
        `routines.taskForm.rotation.member.${userId}.remove`,
      memberUp: (userId: string) =>
        `routines.taskForm.rotation.member.${userId}.up`,
      next: "routines.taskForm.rotation.next",
      nextRow: (index: number) => `routines.taskForm.rotation.nextRow.${index}`,
      order: "routines.taskForm.rotation.order",
      start: "routines.taskForm.rotation.start",
      unit: (unit: string) => `routines.taskForm.rotation.unit.${unit}`,
      units: "routines.taskForm.rotation.units",
    },
    // Spec 182 FR 27: the hint under the frequency of a task that already has marks.
    scheduleHint: "routines.taskForm.scheduleHint",
    startsOn: "routines.taskForm.startsOn",
    // Spec 186: the "Consumes from stock" block (the ids carry the item id; the radio is asserted through the API).
    stock: {
      add: "routines.taskForm.stock.add",
      block: "routines.taskForm.stock.block",
      empty: "routines.taskForm.stock.empty",
      forecast: "routines.taskForm.stock.forecast",
      hint: (itemId: string) => `routines.taskForm.stock.hint.${itemId}`,
      picker: "routines.taskForm.stock.picker",
      pickerItem: (itemId: string) =>
        `routines.taskForm.stock.pickerItem.${itemId}`,
      pickerSearch: "routines.taskForm.stock.pickerSearch",
      quantity: (itemId: string) =>
        `routines.taskForm.stock.quantity.${itemId}`,
      remove: (itemId: string) => `routines.taskForm.stock.remove.${itemId}`,
      row: (itemId: string) => `routines.taskForm.stock.row.${itemId}`,
    },
    stockMode: (mode: string) => `routines.taskForm.stockMode.${mode}`,
    stockModes: "routines.taskForm.stockModes",
    weight: "routines.taskForm.weight",
    weightOption: (weight: number) => `routines.taskForm.weight.${weight}`,
  },
  // Spec 185: the room badge of a task row (the detail, Week and the maintenance rows).
  taskRow: {
    room: (taskId: string) => `routines.taskRow.room.${taskId}`,
  },
  // Spec 184: the rename modal (`routines_template_edit`).
  templateEdit: {
    cancel: "routines.templateEdit.cancel",
    description: "routines.templateEdit.description",
    error: "routines.templateEdit.error",
    name: "routines.templateEdit.name",
    save: "routines.templateEdit.save",
    screen: "routines.templateEdit.screen",
  },
  // Spec 184: the Templates screen (`/routines/templates`); the filter chips sit in a wrapper view (the kit ids are only
  // prefixes).
  templates: {
    back: "routines.templates.back",
    card: (idOrKey: string) => `routines.templates.card.${idOrKey}`,
    chip: (key: string) => `routines.templates.chip.${key}`,
    chips: "routines.templates.chips",
    deleteConfirm: "routines.templates.deleteConfirm",
    error: "routines.templates.error",
    loading: "routines.templates.loading",
    menu: (id: string) => `routines.templates.menu.${id}`,
    menuDelete: (id: string) => `routines.templates.menuDelete.${id}`,
    menuRename: (id: string) => `routines.templates.menuRename.${id}`,
    menuUse: (id: string) => `routines.templates.menuUse.${id}`,
    mineEmpty: "routines.templates.mineEmpty",
    new: "routines.templates.new",
    owner: (id: string) => `routines.templates.owner.${id}`,
    // Spec 185: the "Creates the rooms: ..." line of the review step.
    rooms: "routines.templates.rooms",
    saveCard: "routines.templates.saveCard",
    screen: "routines.templates.screen",
    use: (idOrKey: string) => `routines.templates.use.${idOrKey}`,
  },
  today: {
    backToToday: "routines.today.back-to-today",
    banner: "routines.today.banner",
    check: (taskId: string, dueDate: string) =>
      `routines.today.check.${taskId}.${dueDate}`,
    chipAll: "routines.today.chip-all",
    chipOwner: (id: string) => `routines.today.chip.${id}`,
    chipPersonal: "routines.today.chip-personal",
    dayChip: "routines.today.day-chip",
    dayNext: "routines.today.day-next",
    dayPrev: "routines.today.day-prev",
    doneSection: "routines.today.done-section",
    doneToggle: "routines.today.done-toggle",
    doNow: (taskId: string, dueDate: string) =>
      `routines.today.next-do-now.${taskId}.${dueDate}`,
    empty: "routines.today.empty",
    emptyDone: "routines.today.empty-done",
    error: "routines.today.error",
    // Spec 188: the planned value chip of a row.
    expensePlanChip: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.expensePlanChip`,
    // Spec 191: the habit row of a goal task.
    goalAdd: (taskId: string) => `routines.today.row.${taskId}.goal.add`,
    goalBar: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.goal.bar`,
    goalOther: (taskId: string) => `routines.today.row.${taskId}.goal.other`,
    goalProgress: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.goal.progress`,
    goalRow: (taskId: string) => `routines.today.row.${taskId}.goal`,
    goalUndo: (taskId: string) => `routines.today.row.${taskId}.goal.undo`,
    group: (roomIdOrNone: string) => `routines.today.group.${roomIdOrNone}`,
    // Spec 185: the "By room" group of the Today segmented control, the room groups and their counters.
    groupByRoom: "routines.today.groupByRoom",
    groupCount: (roomIdOrNone: string) =>
      `routines.today.groupCount.${roomIdOrNone}`,
    groupPeriod: "routines.today.group-period",
    groupPerson: "routines.today.group-person",
    loading: "routines.today.loading",
    menuCancel: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.menu.cancel`,
    menuChange: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.menu.change`,
    menuComments: "routines.today.menu-comments",
    menuGoalEntries: "routines.today.menu-goal-entries",
    menuMarkBy: "routines.today.menu-mark-by",
    menuOpenTask: "routines.today.menu-open-task",
    menuPass: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.menu.pass`,
    menuSkip: "routines.today.menu-skip",
    menuSwap: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.menu.swap`,
    menuUndo: "routines.today.menu-undo",
    navBadge: "routines.today.nav-badge",
    nextCard: "routines.today.next-card",
    nextToggle: "routines.today.next-toggle",
    noRoutines: "routines.today.no-routines",
    onlyMine: "routines.today.only-mine",
    overflow: (taskId: string, dueDate: string) =>
      `routines.today.overflow.${taskId}.${dueDate}`,
    ownerChips: "routines.today.owner-chips",
    previousBadge: "routines.today.previous.badge",
    previousSeeAll: "routines.today.previous.seeAll",
    progress: "routines.today.progress",
    progressSkipped: "routines.today.progress-skipped",
    readOnly: "routines.today.read-only",
    request: (id: string) => `routines.today.request.${id}`,
    requestAccept: (id: string) => `routines.today.request.${id}.accept`,
    requestRefuse: (id: string) => `routines.today.request.${id}.refuse`,
    requestResult: (id: string) => `routines.today.request.${id}.result`,
    requestResultAction: (id: string) =>
      `routines.today.request.${id}.result.action`,
    requests: "routines.today.requests",
    retry: "routines.today.retry",
    row: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}`,
    rowBadge: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.swap`,
    rowComments: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.comments`,
    // Spec 185 FR 22: the note icon of a done row.
    rowNote: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.note`,
    // Spec 189 FR 23: "N pts" before the mark, the green "+N" after it (family tasks with points on).
    rowPoints: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.points`,
    rowRequest: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.request`,
    screen: "routines.today.screen",
    section: (key: string) => `routines.today.section.${key}`,
    // Spec 186: the stock chip and badge of a link and the mode label of a task (`stockChip` is the chip, its text is
    // asserted apart from the id).
    stockBadge: (taskId: string, itemId: string) =>
      `routines.today.stockBadge.${taskId}.${itemId}`,
    stockChip: (taskId: string, itemId: string) =>
      `routines.today.stockChip.${taskId}.${itemId}`,
    stockMode: (taskId: string) => `routines.today.stockMode.${taskId}`,
    toast: "routines.today.toast",
    toastUndo: "routines.today.toast-undo",
    turn: (taskId: string, dueDate: string) =>
      `routines.today.row.${taskId}.${dueDate}.turn`,
    weekGoal: "routines.today.week-goal",
  },
  // Spec 177: the "Next 14 days" list of a task (`routines_task_turns`).
  turns: {
    row: (date: string) => `routines.turns.row.${date}`,
    rowBadge: (date: string) => `routines.turns.row.${date}.badge`,
    rowMenu: (date: string) => `routines.turns.row.${date}.menu`,
    screen: "routines.turns.screen",
  },
  // Spec 178: the Week screen (`/routines/week`); the owner chips, the pills and the grid are wrapper views.
  week: {
    // Spec 179: the "did not do the last N times" line under the name of a person.
    alert: (userId: string) => `routines.week.alert.${userId}`,
    banner: "routines.week.banner",
    cell: (row: string, date: string) => `routines.week.cell.${row}.${date}`,
    cellMore: (row: string, date: string) =>
      `routines.week.cell.${row}.${date}.more`,
    chipComments: (taskId: string, date: string) =>
      `routines.week.chip.${taskId}.${date}.comments`,
    current: "routines.week.current",
    day: (date: string) => `routines.week.day.${date}`,
    days: "routines.week.days",
    daySection: (date: string) => `routines.week.day-section.${date}`,
    detail: "routines.week.detail",
    detailAction: (name: string) => `routines.week.detail.action.${name}`,
    detailReason: "routines.week.detail.reason",
    empty: "routines.week.empty",
    // The kit empty state names its action `<id>-action`.
    emptyFiltered: "routines.week.empty-filtered",
    emptyLink: "routines.week.empty-action",
    error: "routines.week.error",
    // Spec 188: the planned value chip of a row.
    expensePlanChip: (taskId: string, dueDate: string) =>
      `routines.week.row.${taskId}.${dueDate}.expensePlanChip`,
    filter: "routines.week.filter.routines",
    filterOption: (routineId: string) => `routines.week.filter.${routineId}`,
    goal: (taskId: string) => `routines.week.goal.${taskId}`,
    grid: "routines.week.grid",
    item: (taskId: string, dueDate: string) =>
      `routines.week.item.${taskId}.${dueDate}`,
    label: "routines.week.label",
    legend: "routines.week.legend",
    legendMissed: "routines.week.legendMissed",
    loading: "routines.week.loading",
    next: "routines.week.next",
    owner: (id: string) => `routines.week.owner.${id}`,
    ownerAll: "routines.week.owner-all",
    owners: "routines.week.owners",
    pills: "routines.week.pills",
    prev: "routines.week.prev",
    row: (userIdOrUnassigned: string) =>
      `routines.week.row.${userIdOrUnassigned}`,
    screen: "routines.week.screen",
    scrollHint: "routines.week.scroll-hint",
    sheet: "routines.week.sheet",
    // Spec 186: the stock chip and badge of a link and the mode label of a task (`stockChip` is the chip, its text is
    // asserted apart from the id).
    stockBadge: (taskId: string, itemId: string) =>
      `routines.week.stockBadge.${taskId}.${itemId}`,
    stockChip: (taskId: string, itemId: string) =>
      `routines.week.stockChip.${taskId}.${itemId}`,
    stockMode: (taskId: string) => `routines.week.stockMode.${taskId}`,
  },
};

export default routineTestIds;
