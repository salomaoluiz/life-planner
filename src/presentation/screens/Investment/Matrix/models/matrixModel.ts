import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  MatrixGroup,
  MatrixKind,
} from "@domain/entities/investment/MatrixEntities";

export const ARCHIVED_FILTER = "ARCHIVED";
export const ALL_CLASSES = "ALL";
export const MATRIX_CLASSES: InvestmentAssetClass[] = [
  InvestmentAssetClass.BR_STOCK,
  InvestmentAssetClass.BR_REIT,
  InvestmentAssetClass.FOREIGN_STOCK,
  InvestmentAssetClass.FIXED_INCOME,
  InvestmentAssetClass.PRIVATE,
];

export type ClassFilter = string | typeof ALL_CLASSES | typeof ARCHIVED_FILTER;

export function countsByClass(groups: MatrixGroup[]) {
  const active = groups.filter((group) => group.archivedAt === null);

  return {
    all: active.length,
    archived: groups.length - active.length,
    byClass: Object.fromEntries(
      MATRIX_CLASSES.map((assetClass) => [
        assetClass,
        active.filter((group) =>
          group.classes.some((item) => item.assetClass === assetClass),
        ).length,
      ]),
    ) as Record<string, number>,
  };
}

export function defaultClassLabels(group: MatrixGroup): string[] {
  return group.classes
    .filter((item) => item.isDefault)
    .map((item) => item.assetClass);
}

export function filterGroups(groups: MatrixGroup[], filter: ClassFilter) {
  if (filter === ARCHIVED_FILTER) {
    return groups.filter((group) => group.archivedAt !== null);
  }

  const active = groups.filter((group) => group.archivedAt === null);

  return filter === ALL_CLASSES
    ? active
    : active.filter((group) =>
        group.classes.some((item) => item.assetClass === filter),
      );
}

export function isEliminatory(kind: MatrixKind): boolean {
  return kind === "ELIMINATORY";
}

// The new order of the non-archived groups after moving one up (-1) or down (+1); unchanged at the edges.
export function moveGroup(
  groups: MatrixGroup[],
  id: string,
  direction: -1 | 1,
): string[] {
  const ids = groups
    .filter((group) => group.archivedAt === null)
    .map((group) => group.id);
  const index = ids.indexOf(id);
  const target = index + direction;

  if (index < 0 || target < 0 || target >= ids.length) {
    return ids;
  }
  [ids[index], ids[target]] = [ids[target] as string, ids[index] as string];

  return ids;
}
