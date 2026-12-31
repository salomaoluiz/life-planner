import {
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

import { buildAddList, splitTasks } from "./AddTemplateUIModel";

function t(key: TranslationKeys, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

function task(name: string): TemplateTask {
  return {
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    maintenance: null,
    name,
    notes: null,
    room: null,
    scheduleMode: "CALENDAR" as const,
    time: { kind: "ANY" },
    weight: 2,
  };
}

it("SHOULD list the app templates by group AND then the user's", () => {
  const data: RoutineTemplates = {
    groups: [
      { key: "HOME", name: "House" },
      { key: "PET", name: "Pet" },
    ],
    items: [
      {
        canWrite: true,
        color: "#000000",
        description: null,
        icon: "home",
        id: "t-1",
        name: "New house",
        owner: { id: "f-1", name: "Silva", type: OwnerType.FAMILY },
        taskCount: 5,
        taskPreview: [],
      },
    ],
    presets: [
      {
        color: "#1",
        description: "",
        group: "PET",
        icon: "dog",
        key: "PET_DOG",
        name: "Dog",
        tasks: [task("A")],
      },
      {
        color: "#1",
        description: "",
        group: "HOME",
        icon: "home",
        key: "HOME_KITCHEN",
        name: "Kitchen",
        tasks: [task("A"), task("B")],
      },
    ],
  };

  const list = buildAddList(data, t);

  expect(list.map((item) => item.id)).toEqual([
    "HOME_KITCHEN",
    "PET_DOG",
    "t-1",
  ]);
  expect(list[0].meta).toContain('"group":"House"');
  expect(list[2].meta).toContain('"owner":"Silva"');
  expect(list[2].isPreset).toBe(false);
});

it("SHOULD set aside the tasks the routine has by name key, ignoring case AND accents", () => {
  const { addable, existing } = splitTasks(
    [task("Clean the bathrooms"), task("Dust the furniture"), task("Mop")],
    ["clean the bathrooms", "Dust the furniture "],
  );

  expect(existing.map((item) => item.name)).toEqual([
    "Clean the bathrooms",
    "Dust the furniture",
  ]);
  expect(addable).toEqual([
    { index: 2, task: expect.objectContaining({ name: "Mop" }) },
  ]);
});

it("SHOULD NOT match a different spelling (only case and accents are ignored)", () => {
  const { addable } = splitTasks(
    [task("Limpar os banheiros")],
    ["limpar os baneiros"],
  );

  expect(addable).toHaveLength(1);
});

it("SHOULD keep one of a name repeated inside the template", () => {
  const { addable, existing } = splitTasks([task("A"), task("a")], []);

  expect(addable).toHaveLength(1);
  expect(existing).toHaveLength(1);
});
