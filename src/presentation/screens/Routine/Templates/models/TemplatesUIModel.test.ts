import {
  RoutinePreset,
  RoutineTemplateItem,
  RoutineTemplates,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

import {
  buildTemplatesModel,
  parseTemplatesFilter,
  TEMPLATES_ALL,
  TEMPLATES_MINE,
} from "./TemplatesUIModel";

function t(key: TranslationKeys, params?: Record<string, unknown>) {
  return params ? `${key}:${JSON.stringify(params)}` : key;
}

const task = {
  frequency: { interval: 1, kind: "INTERVAL" as const, unit: "DAY" as const },
  maintenance: null,
  name: "Feed",
  notes: null,
  room: null,
  scheduleMode: "CALENDAR" as const,
  time: { kind: "ANY" as const },
  weight: 2,
};

function item(
  overrides: Partial<RoutineTemplateItem> = {},
): RoutineTemplateItem {
  return {
    canWrite: true,
    color: "#4F5BD5",
    description: null,
    icon: "dumbbell",
    id: "t-1",
    name: "My ABC",
    owner: { id: "u-1", name: "", type: OwnerType.USER },
    taskCount: 4,
    taskPreview: ["A", "B", "C"],
    ...overrides,
  };
}

function preset(key: string, group: RoutinePreset["group"]): RoutinePreset {
  return {
    color: "#B45309",
    description: "",
    group,
    icon: "dog",
    key,
    name: key,
    tasks: [task, task, task, task],
  };
}

const data: RoutineTemplates = {
  groups: [
    { key: "HOME", name: "House" },
    { key: "PET", name: "Pet" },
  ],
  items: [
    item(),
    item({
      id: "t-2",
      owner: { id: "f-1", name: "Silva", type: OwnerType.FAMILY },
    }),
  ],
  presets: [preset("HOME_KITCHEN", "HOME"), preset("PET_DOG", "PET")],
};

it("SHOULD list All, the groups AND Your templates as chips with their ids", () => {
  const model = buildTemplatesModel(data, TEMPLATES_ALL, t);

  expect(model.chips.map((chip) => chip.key)).toEqual([
    "ALL",
    "HOME",
    "PET",
    "MINE",
  ]);
  expect(model.chips[2].testID).toBe("routines.templates.chip.PET");
});

it("SHOULD show every section AND Your templates under All", () => {
  const model = buildTemplatesModel(data, TEMPLATES_ALL, t);

  expect(model.sections.map((section) => section.key)).toEqual(["HOME", "PET"]);
  expect(model.showApp).toBe(true);
  expect(model.showMine).toBe(true);
});

it("SHOULD show one section AND no user templates for a group filter", () => {
  const model = buildTemplatesModel(data, "PET", t);

  expect(model.sections.map((section) => section.key)).toEqual(["PET"]);
  expect(model.showMine).toBe(false);
});

it("SHOULD hide the presets for Your templates", () => {
  const model = buildTemplatesModel(data, TEMPLATES_MINE, t);

  expect(model.showApp).toBe(false);
  expect(model.showMine).toBe(true);
});

it("SHOULD say Personal for a personal template AND name the family otherwise", () => {
  const model = buildTemplatesModel(data, TEMPLATES_ALL, t);

  expect(model.mine[0].meta).toContain('"owner":"routines.form.personal"');
  expect(model.mine[1].meta).toContain('"owner":"Silva"');
});

it("SHOULD preview the first three names AND the rest of a preset", () => {
  const model = buildTemplatesModel(data, TEMPLATES_ALL, t);

  expect(model.sections[1].cards[0].preview).toBe(
    'Feed, Feed, Feed routines.templates.andMore:{"count":1}',
  );
  expect(model.sections[1].cards[0].testKey).toBe("PET_DOG");
  expect(model.sections[1].cards[0].tint).toBe("#FFF4E0");
});

it("SHOULD trust only a stored filter that is a chip", () => {
  expect(parseTemplatesFilter("PET")).toBe("PET");
  expect(parseTemplatesFilter("MINE")).toBe("MINE");
  expect(parseTemplatesFilter("x")).toBe("ALL");
  expect(parseTemplatesFilter(undefined)).toBe("ALL");
});
