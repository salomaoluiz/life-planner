import {
  RoutineExpenseCandidate,
  RoutineExpenseCandidatesPage,
  RoutineExpenseCategory,
  RoutineExpenseGroupType,
  RoutineExpenseItem,
  RoutineExpenseKind,
  RoutineExpensePage,
  RoutineExpenseSummary,
} from "@domain/entities/routine/RoutineExpenseEntities";

type Json = Record<string, unknown>;

const GROUP_TYPES = Object.values(RoutineExpenseGroupType);

// Spec 187 section 7: the API omits a flag that is false, money stays in integer cents. An older API or a value this app
// does not know never crashes a read: flags are false, a list is empty, an unknown group type is a single row.
class RoutineExpenseModel {
  static toCandidate(data: Json): RoutineExpenseCandidate {
    const current = asJson(data.currentRoutine);
    const frequency = asJson(data.frequency);

    return {
      ...optionalString("categoryId", data.categoryId),
      ...(current
        ? {
            currentRoutine: {
              id: String(current.id),
              name: String(current.name ?? ""),
            },
          }
        : {}),
      currency: String(data.currency ?? "BRL"),
      date: String(data.date ?? ""),
      description: String(data.description ?? ""),
      ...(frequency
        ? {
            frequency: {
              interval: Number(frequency.interval ?? 1),
              unit: String(frequency.unit ?? ""),
            },
          }
        : {}),
      groupId: String(data.groupId),
      groupType: toGroupType(data.groupType),
      ...(typeof data.installmentCount === "number"
        ? { installmentCount: data.installmentCount }
        : {}),
      kind: toKind(data.kind),
      ...optionalPayer(data.payer),
      projected: data.projected === true,
      ...optionalString("sourceName", data.sourceName),
      value: Number(data.value ?? 0),
    };
  }

  static toCandidatesPage(data: Json): RoutineExpenseCandidatesPage {
    return {
      categories: toCategories(asJson(data.lookups)?.categories),
      items: toList(data.items).map((row) =>
        RoutineExpenseModel.toCandidate(row),
      ),
      nextCursor: typeof data.nextCursor === "string" ? data.nextCursor : null,
      suggestions: toList(data.suggestions).map((row) =>
        RoutineExpenseModel.toCandidate(row),
      ),
    };
  }

  static toItem(data: Json): RoutineExpenseItem {
    const installment = asJson(data.installment);
    const occurrence = asJson(data.occurrence);

    return {
      approx: data.approx === true,
      canOpen: data.canOpen === true,
      canRemove: data.canRemove === true,
      ...optionalString("categoryId", data.categoryId),
      currency: String(data.currency ?? "BRL"),
      date: String(data.date ?? ""),
      description: String(data.description ?? ""),
      groupId: String(data.groupId),
      groupType: toGroupType(data.groupType),
      id: String(data.id),
      ...(installment
        ? {
            installment: {
              count: Number(installment.count ?? 0),
              number: Number(installment.number ?? 0),
            },
          }
        : {}),
      kind: toKind(data.kind),
      ...(occurrence
        ? { occurrence: { number: Number(occurrence.number ?? 0) } }
        : {}),
      ...(data.paid === true ? { paid: true } : {}),
      ...optionalPayer(data.payer),
      personal: data.personal === true,
      planned: data.planned === true,
      ...optionalString("sourceName", data.sourceName),
      ...optionalString("taskId", data.taskId),
      value: Number(data.value ?? 0),
      ...(typeof data.valueBrl === "number" ? { valueBrl: data.valueBrl } : {}),
    };
  }

  static toPage(data: Json): RoutineExpensePage {
    const lookups = asJson(data.lookups);
    const summary = asJson(data.summary);

    return {
      categories: toCategories(lookups?.categories),
      items: toList(data.items).map((row) => RoutineExpenseModel.toItem(row)),
      nextCursor: typeof data.nextCursor === "string" ? data.nextCursor : null,
      ...(summary ? { summary: RoutineExpenseModel.toSummary(summary) } : {}),
      tasks: toTasks(lookups?.tasks),
    };
  }

  static toSummary(data: Json): RoutineExpenseSummary {
    const month = asJson(data.month) ?? {};
    const last12 = asJson(data.last12) ?? {};
    const stock = asJson(data.stock) ?? {};

    return {
      last12: {
        approx: last12.approx === true,
        average: Number(last12.average ?? 0),
        byMonth: toList(last12.byMonth).map((row) => ({
          month: String(row.month ?? ""),
          total: Number(row.total ?? 0),
        })),
        byTask: toList(last12.byTask).map((row) => ({
          taskId: typeof row.taskId === "string" ? row.taskId : null,
          total: Number(row.total ?? 0),
        })),
        missingRate: Number(last12.missingRate ?? 0),
        total: Number(last12.total ?? 0),
      },
      month: {
        approx: month.approx === true,
        count: Number(month.count ?? 0),
        missingRate: Number(month.missingRate ?? 0),
        month: String(month.month ?? ""),
        ...(typeof month.planned === "number"
          ? { planned: month.planned }
          : {}),
        ...(typeof month.plannedCount === "number"
          ? { plannedCount: month.plannedCount }
          : {}),
        total: Number(month.total ?? 0),
      },
      stock: {
        approx: stock.approx === true,
        last12: Number(stock.last12 ?? 0),
        missingRate: Number(stock.missingRate ?? 0),
        month: Number(stock.month ?? 0),
        noValueCount: Number(stock.noValueCount ?? 0),
      },
    };
  }
}

function asJson(value: unknown): Json | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Json)
    : undefined;
}

function optionalPayer(value: unknown): {
  payer?: { id: string; name: string };
} {
  const payer = asJson(value);

  return payer
    ? { payer: { id: String(payer.id), name: String(payer.name ?? "") } }
    : {};
}

function optionalString<K extends string>(
  key: K,
  value: unknown,
): Partial<Record<K, string>> {
  return typeof value === "string"
    ? ({ [key]: value } as Partial<Record<K, string>>)
    : {};
}

function toCategories(value: unknown): Record<string, RoutineExpenseCategory> {
  const result: Record<string, RoutineExpenseCategory> = {};

  toList(value).forEach((row) => {
    result[String(row.id)] = {
      color: String(row.color ?? ""),
      icon: String(row.icon ?? ""),
      name: String(row.name ?? ""),
      path: Array.isArray(row.path) ? row.path.map(String) : [],
    };
  });

  return result;
}

function toGroupType(value: unknown): RoutineExpenseGroupType {
  return GROUP_TYPES.includes(value as RoutineExpenseGroupType)
    ? (value as RoutineExpenseGroupType)
    : RoutineExpenseGroupType.SINGLE;
}

function toKind(value: unknown): RoutineExpenseKind {
  return value === "INCOME" ? "INCOME" : "EXPENSE";
}

function toList(value: unknown): Json[] {
  return Array.isArray(value)
    ? value.filter(
        (row): row is Json => typeof row === "object" && row !== null,
      )
    : [];
}

function toTasks(value: unknown): Record<string, string> {
  const result: Record<string, string> = {};

  toList(value).forEach((row) => {
    result[String(row.id)] = String(row.name ?? "");
  });

  return result;
}

export default RoutineExpenseModel;
