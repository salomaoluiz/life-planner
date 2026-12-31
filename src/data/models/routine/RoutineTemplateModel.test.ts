import RoutineTemplateModel from "./RoutineTemplateModel";

const task = {
  frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
  name: "Feed (morning)",
  notes: null,
  time: { kind: "PERIOD", period: "MORNING" },
  weight: 1,
};

it("SHOULD map the groups, the presets and the user templates", () => {
  const result = RoutineTemplateModel.toTemplates({
    groups: [{ key: "PET", name: "Pet" }],
    items: [
      {
        canWrite: false,
        color: "#B45309",
        description: null,
        icon: "dog",
        id: "t-1",
        name: "Mel's care",
        owner: { id: "u-1", name: "", type: "USER" },
        taskCount: 7,
        taskPreview: ["Feed (morning)"],
      },
    ],
    presets: [
      {
        color: "#B45309",
        description: "Food",
        group: "PET",
        icon: "dog",
        key: "PET_DOG",
        name: "Dog care",
        tasks: [task],
      },
    ],
  });

  expect(result.groups).toEqual([{ key: "PET", name: "Pet" }]);
  expect(result.items[0]).toMatchObject({
    canWrite: false,
    description: null,
    owner: { name: "", type: "USER" },
    taskCount: 7,
    taskPreview: ["Feed (morning)"],
  });
  expect(result.presets[0].tasks[0]).toMatchObject({
    frequency: { kind: "INTERVAL", unit: "DAY" },
    time: { kind: "PERIOD", period: "MORNING" },
    weight: 1,
  });
});

it("SHOULD read a detail with its tasks and tolerate missing lists", () => {
  const detail = RoutineTemplateModel.toDetail({
    canWrite: true,
    template: { id: "t-1", name: "A", owner: {}, tasks: [task] },
  });

  expect(detail.template.tasks).toHaveLength(1);
  expect(detail.template.description).toBeNull();
  expect(RoutineTemplateModel.toTemplates({})).toEqual({
    groups: [],
    items: [],
    presets: [],
  });
  expect(RoutineTemplateModel.toGroup("X")).toBe("HOME");
});

it("SHOULD fall back to defaults WHEN the payload is empty", () => {
  const detail = RoutineTemplateModel.toDetail({ canWrite: false });

  expect(detail.canWrite).toBe(false);
  expect(detail.template).toMatchObject({
    color: "",
    description: null,
    icon: "",
    name: "",
    owner: { id: "", name: "", type: "undefined" },
    taskCount: 0,
    taskPreview: [],
    tasks: [],
  });
});

it("SHOULD keep the description AND the owner name WHEN they are strings AND ignore a non-list preview or tasks", () => {
  const item = RoutineTemplateModel.toItem({
    canWrite: false,
    color: "#fff",
    description: "Food",
    icon: "dog",
    id: "t-1",
    name: "Dog",
    owner: { id: "u-1", name: "Ana", type: "USER" },
    taskCount: 2,
    taskPreview: "nope",
  });

  expect(item).toMatchObject({
    canWrite: false,
    description: "Food",
    owner: { id: "u-1", name: "Ana", type: "USER" },
    taskPreview: [],
  });
  expect(RoutineTemplateModel.toTasks("nope")).toEqual([]);
});

it("SHOULD read a preset AND a task WHEN every optional field is missing OR set", () => {
  expect(RoutineTemplateModel.toPreset({ key: "K" })).toMatchObject({
    color: "",
    description: "",
    group: "HOME",
    icon: "",
    key: "K",
    name: "",
    tasks: [],
  });
  expect(RoutineTemplateModel.toTask({})).toMatchObject({
    name: "",
    notes: null,
  });
  expect(RoutineTemplateModel.toTask({ ...task, notes: "Careful" }).notes).toBe(
    "Careful",
  );
  expect(RoutineTemplateModel.toTemplates({ groups: [{}] }).groups).toEqual([
    { key: "HOME", name: "" },
  ]);
});

describe("rooms and modes (spec 185)", () => {
  it("SHOULD read the room of a preset task as a key AND a name, the mode AND the maintenance choice", () => {
    const [preset] = RoutineTemplateModel.toTemplates({
      presets: [
        {
          group: "HOME",
          key: "HOME_MAINTENANCE",
          tasks: [
            {
              ...task,
              maintenance: true,
              room: { key: "KITCHEN", name: "Kitchen" },
              scheduleMode: "FROM_LAST_DONE",
            },
          ],
        },
      ],
    }).presets;

    expect(preset.tasks[0]).toMatchObject({
      maintenance: true,
      room: { key: "KITCHEN", name: "Kitchen" },
      scheduleMode: "FROM_LAST_DONE",
    });
  });

  it("SHOULD read the room NAME of a saved template task AND an older task as no room, calendar, automatic", () => {
    expect(
      RoutineTemplateModel.toTask({ ...task, room: "Cozinha" }),
    ).toMatchObject({
      room: { key: null, name: "Cozinha" },
    });
    expect(RoutineTemplateModel.toTask(task)).toMatchObject({
      maintenance: null,
      room: null,
      scheduleMode: "CALENDAR",
    });
    expect(RoutineTemplateModel.toTask({ ...task, room: "" }).room).toBeNull();
    expect(
      RoutineTemplateModel.toTask({ ...task, room: { key: "X" } }).room,
    ).toBeNull();
  });
});
