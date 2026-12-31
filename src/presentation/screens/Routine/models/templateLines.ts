import { TemplateTask } from "@domain/entities/routine/RoutineTemplateEntities";
import {
  routineSummaryLine,
  SummaryContext,
  Translate,
} from "@screens/Routine/models/routineSummary";

export interface TemplateLine {
  name: string;
  summary: string;
}

// "A, B, C and 5 more": the first names and how many are left (the template list and the empty tiles).
export function taskPreviewText(
  names: string[],
  total: number,
  t: Translate,
): string {
  const shown = names.slice(0, 3);
  const rest = total - shown.length;
  const text = shown.join(", ");

  return rest > 0
    ? `${text} ${t("routines.templates.andMore", { count: rest })}`
    : text;
}

// Spec 184 FR 10 and 11: "Feed (morning) · Every day · Morning" for each task of a template; a task that starts today is
// described as the 173 summary of a task whose start date is today.
export function templateTaskLines(
  tasks: TemplateTask[],
  ctx: SummaryContext,
  today: string,
): TemplateLine[] {
  return tasks.map((task) => ({
    name: task.name,
    summary: routineSummaryLine(
      { frequency: task.frequency, startDate: today, time: task.time },
      ctx,
    ),
  }));
}
