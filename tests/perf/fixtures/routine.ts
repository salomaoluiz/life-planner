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

export { routineDay, routineDetail, routineItem, routinesPage };
