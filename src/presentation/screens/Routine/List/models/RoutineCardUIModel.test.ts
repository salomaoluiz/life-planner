import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import RoutineCardUIModel, { peopleLine } from "./RoutineCardUIModel";

const t = jest.fn((key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key,
);
const members = new Map([
  ["bia", { name: "Bia", photoUrl: "p" }],
  ["me", { name: "Ana" }],
]);

function build(overrides?: Partial<RoutineSummary>, showOwner = true) {
  return new RoutineCardUIModel(routine(overrides), {
    members,
    selfId: "me",
    showOwner,
    t: t as never,
  });
}

function routine(overrides: Partial<RoutineSummary> = {}): RoutineSummary {
  return {
    archivedAt: null,
    assigneeIds: ["bia", "me", "gone"],
    color: "#0E6B4F",
    description: null,
    icon: "home",
    id: "r-1",
    name: "House",
    owner: { id: "f-1", name: "Family One", type: OwnerType.FAMILY },
    readOnly: false,
    taskCount: 6,
    taskPreview: ["A", "B", "C"],
    ...overrides,
  };
}

it("SHOULD word the task count AND the preview with 'and N more'", () => {
  const model = build();

  expect(model.tasksText).toBe('routines.card.tasks_other:{"count":6}');
  expect(model.previewText).toBe('A, B, C routines.card.more:{"count":3}');
});

it("SHOULD show the whole preview WHEN it holds every task", () => {
  expect(build({ taskCount: 2, taskPreview: ["A", "B"] }).previewText).toBe(
    "A, B",
  );
  expect(build({ taskCount: 1, taskPreview: ["A"] }).tasksText).toBe(
    'routines.card.tasks_one:{"count":1}',
  );
});

it("SHOULD say there are no tasks yet", () => {
  expect(build({ taskCount: 0, taskPreview: [] }).previewText).toBe(
    "routines.card.noTasks",
  );
});

it("SHOULD list the user first as You, skip unknown people AND build the phone text", () => {
  const model = build();

  expect(model.people.map((person) => person.name)).toEqual([
    "routines.card.you",
    "Bia",
  ]);
  expect(model.people[1].photoUrl).toBe("p");
  expect(model.peopleText).toBe(
    'routines.card.peopleTwo:{"first":"routines.card.you","second":"Bia"}',
  );
});

it("SHOULD have no people on a personal routine AND carry the flags of the card", () => {
  const model = build(
    {
      archivedAt: "2026-12-01T00:00:00Z",
      owner: { id: "u", name: "", type: OwnerType.USER },
      readOnly: true,
    },
    false,
  );

  expect(model.people).toEqual([]);
  expect(model.peopleText).toBe("");
  expect(model.isFamily).toBe(false);
  expect(model.archived).toBe(true);
  expect(model.readOnly).toBe(true);
  expect(model.showOwner).toBe(false);
});

describe("peopleLine", () => {
  it("SHOULD join one, two AND more names", () => {
    expect(peopleLine([], t as never)).toBe("");
    expect(peopleLine(["A"], t as never)).toBe("A");
    expect(peopleLine(["A", "B", "C", "D"], t as never)).toBe(
      'routines.card.peopleMore:{"count":2,"first":"A","second":"B"}',
    );
  });
});
