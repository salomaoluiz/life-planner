import {
  ROUTINE_TEMPLATE_GROUPS,
  RoutinePreset,
  RoutineTemplateGroup,
  RoutineTemplateItem,
  RoutineTemplates,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import pluralKey from "@presentation/i18n/pluralKey";
import { Translate } from "@screens/Routine/models/routineSummary";
import { taskPreviewText } from "@screens/Routine/models/templateLines";
import { templateTint } from "@screens/Routine/models/templateTints";
import routineTestIds from "@screens/Routine/testIds";

export const TEMPLATES_ALL = "ALL";
export const TEMPLATES_MINE = "MINE";

export type TemplatesFilter =
  | RoutineTemplateGroup
  | typeof TEMPLATES_ALL
  | typeof TEMPLATES_MINE;

const FILTERS: string[] = [
  TEMPLATES_ALL,
  ...ROUTINE_TEMPLATE_GROUPS,
  TEMPLATES_MINE,
];

export interface TemplateCardUI {
  canWrite: boolean;
  icon: string;
  id: string;
  isPreset: boolean;
  meta: string;
  name: string;
  preview: string;
  testKey: string;
  tileColor: string;
  tint: string;
}

export interface TemplateChipUI {
  key: TemplatesFilter;
  label: string;
  testID: string;
}

export interface TemplateSectionUI {
  cards: TemplateCardUI[];
  key: RoutineTemplateGroup;
  title: string;
}

export interface TemplatesUIModel {
  chips: TemplateChipUI[];
  mine: TemplateCardUI[];
  sections: TemplateSectionUI[];
  showApp: boolean;
  showMine: boolean;
}

// Spec 184 FR 19: the chips (All, the five groups, Your templates), the preset sections and "Your templates".
export function buildTemplatesModel(
  data: RoutineTemplates,
  filter: TemplatesFilter,
  t: Translate,
): TemplatesUIModel {
  const ids = routineTestIds.templates;
  const chips: TemplateChipUI[] = [
    {
      key: TEMPLATES_ALL,
      label: t("routines.templates.all"),
      testID: ids.chip(TEMPLATES_ALL),
    },
    ...data.groups.map((group) => ({
      key: group.key,
      label: group.name,
      testID: ids.chip(group.key),
    })),
    {
      key: TEMPLATES_MINE,
      label: t("routines.templates.mine"),
      testID: ids.chip(TEMPLATES_MINE),
    },
  ];
  const showApp = filter !== TEMPLATES_MINE;

  return {
    chips,
    mine: data.items.map((item) => userCard(item, t)),
    sections: data.groups
      .filter((group) => filter === TEMPLATES_ALL || filter === group.key)
      .map((group) => ({
        cards: data.presets
          .filter((preset) => preset.group === group.key)
          .map((preset) => presetCard(preset, t)),
        key: group.key,
        title: group.name,
      }))
      .filter((section) => section.cards.length > 0),
    showApp,
    showMine: filter === TEMPLATES_ALL || filter === TEMPLATES_MINE,
  };
}

// The stored filter is only trusted when it is one of the chips (a corrupt or old value shows "All").
export function parseTemplatesFilter(value: unknown): TemplatesFilter {
  return typeof value === "string" && FILTERS.includes(value)
    ? (value as TemplatesFilter)
    : TEMPLATES_ALL;
}

function presetCard(preset: RoutinePreset, t: Translate): TemplateCardUI {
  const count = preset.tasks.length;

  return {
    canWrite: false,
    icon: preset.icon,
    id: preset.key,
    isPreset: true,
    meta: t(pluralKey("routines.templates.metaApp", count), { count }),
    name: preset.name,
    preview: taskPreviewText(
      preset.tasks.map((task) => task.name),
      count,
      t,
    ),
    testKey: preset.key,
    tileColor: preset.color,
    tint: templateTint(preset.color),
  };
}

function userCard(item: RoutineTemplateItem, t: Translate): TemplateCardUI {
  // A personal template carries no owner name: the client says "Personal".
  const owner =
    item.owner.type === OwnerType.USER || !item.owner.name
      ? t("routines.form.personal")
      : item.owner.name;

  return {
    canWrite: item.canWrite,
    icon: item.icon,
    id: item.id,
    isPreset: false,
    meta: t(pluralKey("routines.templates.meta", item.taskCount), {
      count: item.taskCount,
      owner,
    }),
    name: item.name,
    preview: taskPreviewText(item.taskPreview, item.taskCount, t),
    testKey: item.id,
    tileColor: item.color,
    tint: templateTint(item.color),
  };
}
