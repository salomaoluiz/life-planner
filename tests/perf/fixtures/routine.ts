import { routineClockIn } from "@domain/services/routine/routineOccurrence";

// Spec 173: one routine of a family, as the routines API answers it (list item, detail with a task).
const routineItem = {
  archivedAt: null,
  assigneeIds: [],
  color: "#4F5BD5",
  description: null,
  icon: "clock-outline",
  id: "routine-1",
  name: "House",
  owner: {
    id: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
    name: "",
    type: "USER",
  },
  readOnly: false,
  taskCount: 1,
  taskPreview: ["Take out the trash"],
};

const routinesPage = {
  counts: { active: 1, archived: 0 },
  items: [routineItem],
  nextCursor: null,
};

const routineDetail = {
  archivedTasks: [],
  item: { ...routineItem, markCount: 0 },
  tasks: [
    {
      archivedAt: null,
      assigneeIds: [],
      endDate: null,
      frequency: {
        interval: 1,
        kind: "INTERVAL",
        unit: "WEEK",
        weekdays: [1, 3, 5],
      },
      id: "task-1",
      markCount: 0,
      name: "Take out the trash",
      notes: null,
      routineId: "routine-1",
      startDate: "2026-12-21",
      time: { kind: "EXACT", time: "20:00" },
    },
  ],
};

// Spec 174: a day with one pending occurrence of the routine above (the Today screen and the skip / mark-by modals).
const routineDay = {
  date: "2026-12-21",
  items: [
    {
      dueDate: "2026-12-21",
      mark: null,
      routineId: "routine-1",
      state: "PENDING",
      task: {
        assigneeIds: [],
        frequencyKind: "INTERVAL",
        name: "Take out the trash",
        time: { kind: "EXACT", time: "20:00" },
      },
      taskId: "task-1",
      week: null,
    },
  ],
  previous: [],
  routines: {
    "routine-1": {
      color: routineItem.color,
      icon: routineItem.icon,
      name: routineItem.name,
      owner: routineItem.owner,
      readOnly: false,
    },
  },
  summary: { done: 0, due: 1, skipped: 0 },
  timeZone: "America/Sao_Paulo",
  today: "2026-12-21",
  upcoming: [],
  weekGoals: [],
};

// Spec 178: the week of the same routine (one person, one occurrence, one goal).
const routineWeek = {
  days: [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27",
  ],
  items: [{ ...routineDay.items[0], rowUserId: routineItem.owner.id }],
  people: [{ kind: "VIEWER", name: "Alex", userId: routineItem.owner.id }],
  routines: routineDay.routines,
  showUnassigned: false,
  timeZone: "America/Sao_Paulo",
  today: "2026-12-21",
  week: "2026-12-21",
  weekGoals: [],
};

// Spec 181: the Home card read (4 pending rows, a week goal, one overdue from an earlier day). `today` follows the real
// clock in the user zone: a fixed date made the screen see "the day moved" (FR 21) and read the card twice.
const homeToday = routineClockIn("America/Sao_Paulo", new Date()).today;
const routineHome = {
  hasRoutines: true,
  pending: ["task-1", "task-2", "task-3", "task-4"].map((taskId, index) => ({
    anyMember: false,
    dayPeriod: null,
    dueDate: homeToday,
    name: `Task ${index + 1}`,
    ownerUserId: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
    routineId: "routine-1",
    state: "PENDING",
    taskId,
    timeKind: "EXACT",
    timeOfDay: `1${index}:00`,
  })),
  pendingTotal: 4,
  routines: {
    "routine-1": { color: "#4F5BD5", icon: "clock-outline", name: "House" },
  },
  summary: {
    done: 1,
    due: 5,
    incomingRequests: 0,
    myOverdue: 1,
    skipped: 0,
    tomorrowDue: 3,
  },
  timeZone: "America/Sao_Paulo",
  today: homeToday,
  weekGoals: [
    {
      done: 1,
      name: "Gym",
      routineId: "routine-1",
      target: 3,
      taskId: "task-5",
    },
  ],
  weekGoalsTotal: 1,
};

// Spec 187: the first page of the link modal (a suggestion and a plain row).
const routineExpenseCandidates = {
  items: [
    {
      categoryId: "category-1",
      currency: "BRL",
      date: "2026-12-20",
      description: "Pet shop",
      groupId: "group-2",
      groupType: "SINGLE",
      kind: "EXPENSE",
      value: 3990,
    },
  ],
  lookups: {
    categories: {
      "category-1": {
        color: "#4F5BD5",
        icon: "paw",
        id: "category-1",
        name: "Pet",
        path: ["Pet"],
      },
    },
  },
  nextCursor: null,
  suggestions: [
    {
      categoryId: "category-1",
      currency: "BRL",
      date: "2026-12-22",
      description: "Vet clinic",
      groupId: "group-1",
      groupType: "SINGLE",
      kind: "EXPENSE",
      value: 12000,
    },
  ],
};

// Spec 190: the conversation of one occurrence (`GET /routines/tasks/:taskId/occurrences/:dueDate/comments`).
const routineComments = {
  items: [
    {
      author: { id: "8a6e0804-2bd0-4672-b79d-d97027f9071a", name: "Ana" },
      body: "The medicine ran out.",
      canEdit: true,
      createdAt: "2026-12-21T11:14:00.000Z",
      id: "comment-1",
    },
  ],
  members: [{ id: "8a6e0804-2bd0-4672-b79d-d97027f9071a", name: "Ana" }],
  occurrence: {
    dueDate: "2026-12-21",
    ownerType: "FAMILY",
    readOnly: false,
    routineName: "House",
    state: "PENDING",
    taskId: "task-1",
    taskName: "Take out the trash",
  },
};

// Spec 191: the entries of one goal day (`GET /routines/tasks/:taskId/goal-days/:dueDate`).
const routineGoalDay = {
  allowedDates: ["2026-12-21", "2026-12-20"],
  day: {
    canLog: true,
    dueDate: "2026-12-21",
    entryCount: 1,
    goal: 8,
    state: "IN_PROGRESS",
    taskId: "task-1",
    total: 3,
    unit: "GLASSES",
  },
  entries: [{ amount: 3, id: "entry-1", loggedAt: "2026-12-21T11:14:00.000Z" }],
};

export {
  routineComments,
  routineDay,
  routineDetail,
  routineExpenseCandidates,
  routineGoalDay,
  routineHome,
  routineItem,
  routinesPage,
  routineWeek,
};
