import {
  RoutinePreset,
  RoutineTemplateDetail,
  RoutineTemplateGroup,
  RoutineTemplateItem,
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  SummaryContext,
  Translate,
} from "@screens/Routine/models/routineSummary";
import {
  TemplateLine,
  templateTaskLines,
} from "@screens/Routine/models/templateLines";
import { templateTint } from "@screens/Routine/models/templateTints";

export const NEW_MINE = "MINE";

export interface ChooseCardUI {
  count: string;
  icon: string;
  id: string;
  isPreset: boolean;
  lines: TemplateLine[];
  meta: string;
  name: string;
  preview: string;
  tileColor: string;
  tint: string;
}

export interface ChooseGroupUI {
  count: string;
  dotColor: string;
  key: NewGroupKey;
  label: string;
  selected: boolean;
}

export type NewGroupKey = RoutineTemplateGroup | typeof NEW_MINE;

// What the review needs of the chosen template: a preset or a saved one (its tasks are read when it is picked).
export interface ReviewSource {
  description: string;
  icon: string;
  key: string;
  name: string;
  routineColor: string;
  tasks: TemplateTask[];
}

// Spec 184 FR 10: the left column (a button per group with its count, "Your templates" last) and the right one (the templates
// of the selected group with their tasks).
export function buildChoose(
  data: RoutineTemplates,
  selected: NewGroupKey,
  ctx: SummaryContext,
  today: string,
  mineLabel: string,
  mineColor: string,
): { cards: ChooseCardUI[]; groups: ChooseGroupUI[] } {
  const { t } = ctx;
  const groups: ChooseGroupUI[] = [
    ...data.groups.map((group) => {
      const presets = data.presets.filter((p) => p.group === group.key);

      return {
        count: countText(presets.length, t),
        dotColor: presets[0]?.color ?? mineColor,
        key: group.key as NewGroupKey,
        label: group.name,
        selected: selected === group.key,
      };
    }),
    {
      count: countText(data.items.length, t),
      dotColor: mineColor,
      key: NEW_MINE,
      label: mineLabel,
      selected: selected === NEW_MINE,
    },
  ];
  const cards =
    selected === NEW_MINE
      ? data.items.map((item) => userCard(item, t))
      : data.presets
          .filter((preset) => preset.group === selected)
          .map((preset) => presetCard(preset, ctx, today));

  return { cards, groups };
}

export function presetSource(preset: RoutinePreset): ReviewSource {
  return {
    description: preset.description,
    icon: preset.icon,
    key: preset.key,
    name: preset.name,
    routineColor: preset.color,
    tasks: preset.tasks,
  };
}

export function templateSource(
  template: RoutineTemplateDetail["template"],
): ReviewSource {
  return {
    description: template.description ?? "",
    icon: template.icon,
    key: template.id,
    name: template.name,
    routineColor: template.color,
    tasks: template.tasks,
  };
}

function countText(count: number, t: Translate): string {
  return t(pluralKey("routines.new.count", count), { count });
}

function presetCard(
  preset: RoutinePreset,
  ctx: SummaryContext,
  today: string,
): ChooseCardUI {
  const count = preset.tasks.length;

  return {
    count: ctx.t(pluralKey("routines.templates.taskCount", count), { count }),
    icon: preset.icon,
    id: preset.key,
    isPreset: true,
    lines: templateTaskLines(preset.tasks, ctx, today),
    meta: ctx.t(pluralKey("routines.templates.metaApp", count), { count }),
    name: preset.name,
    preview: preset.tasks
      .slice(0, 3)
      .map((task) => task.name)
      .join(", "),
    tileColor: preset.color,
    tint: templateTint(preset.color),
  };
}

function userCard(item: RoutineTemplateItem, t: Translate): ChooseCardUI {
  return {
    count: t(pluralKey("routines.templates.taskCount", item.taskCount), {
      count: item.taskCount,
    }),
    icon: item.icon,
    id: item.id,
    isPreset: false,
    // Saved templates list only the first names: their tasks are read when the template is picked.
    lines: item.taskPreview.map((name) => ({ name, summary: "" })),
    meta: t(pluralKey("routines.templates.meta", item.taskCount), {
      count: item.taskCount,
      owner: item.owner.name || t("routines.form.personal"),
    }),
    name: item.name,
    preview: item.taskPreview.join(", "),
    tileColor: item.color,
    tint: templateTint(item.color),
  };
}
