import { RoutineStockLinkCleared } from "@domain/entities/routine/RoutineStockEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface StockClearedUI {
  // One line per task: "Feed the dog stops using Dog food: no item with that name in the family".
  lines: { taskId: string; text: string }[];
  title: string;
}

// Spec 186 FR 24: the links the move to a family dropped, grouped by task (a task with two dropped items has one line).
export function stockClearedUI(
  cleared: RoutineStockLinkCleared[],
  t: Translate,
): null | StockClearedUI {
  if (cleared.length === 0) {
    return null;
  }

  const byTask = new Map<string, { items: string[]; name: string }>();

  cleared.forEach((link) => {
    const entry = byTask.get(link.taskId) ?? {
      items: [],
      name: link.taskName,
    };

    entry.items.push(link.itemName);
    byTask.set(link.taskId, entry);
  });

  return {
    lines: [...byTask.entries()].map(([taskId, entry]) => ({
      taskId,
      text: t("routines.move.stockCleared", {
        item: entry.items.join(", "),
        task: entry.name,
      }),
    })),
    title: t(pluralKey("routines.toast.stockCleared", byTask.size), {
      count: byTask.size,
    }),
  };
}
