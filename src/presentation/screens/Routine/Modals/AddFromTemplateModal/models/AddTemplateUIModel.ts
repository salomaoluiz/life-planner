import {
  RoutineTemplates,
  TemplateTask,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import pluralKey from "@presentation/i18n/pluralKey";
import { Translate } from "@screens/Routine/models/routineSummary";
import { nameKey } from "@screens/Routine/models/templateReview";

export interface AddListItemUI {
  id: string;
  isPreset: boolean;
  meta: string;
  name: string;
}

export interface AddRowUI {
  index: number;
  task: TemplateTask;
}

// Spec 184 FR 15: every app template (by group) then the user's, the picked one with a 2 px line.
export function buildAddList(
  data: RoutineTemplates,
  t: Translate,
): AddListItemUI[] {
  const presets = data.groups.flatMap((group) =>
    data.presets
      .filter((preset) => preset.group === group.key)
      .map((preset) => ({
        id: preset.key,
        isPreset: true,
        meta: t(
          pluralKey("routines.addTemplate.metaApp", preset.tasks.length),
          {
            count: preset.tasks.length,
            group: group.name,
          },
        ),
        name: preset.name,
      })),
  );
  const mine = data.items.map((item) => ({
    id: item.id,
    isPreset: false,
    meta: t(pluralKey("routines.addTemplate.metaOwner", item.taskCount), {
      count: item.taskCount,
      owner:
        item.owner.type === OwnerType.USER || !item.owner.name
          ? t("routines.form.personal")
          : item.owner.name,
    }),
    name: item.name,
  }));

  return [...presets, ...mine];
}

// The tasks the routine already has by name key (not tickable, listed apart) and the ones that can be added.
export function splitTasks(
  tasks: TemplateTask[],
  existingNames: string[],
): { addable: AddRowUI[]; existing: TemplateTask[] } {
  const keys = new Set(existingNames.map(nameKey));
  const seen = new Set<string>();
  const addable: AddRowUI[] = [];
  const existing: TemplateTask[] = [];

  tasks.forEach((task, index) => {
    const key = nameKey(task.name);

    if (keys.has(key) || seen.has(key)) {
      existing.push(task);

      return;
    }

    seen.add(key);
    addable.push({ index, task });
  });

  return { addable, existing };
}
