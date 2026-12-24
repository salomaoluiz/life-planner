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
