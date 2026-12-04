import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";

import {
  ALL_CLASSES,
  ARCHIVED_FILTER,
  countsByClass,
  defaultClassLabels,
  filterGroups,
  isEliminatory,
  moveGroup,
} from "./matrixModel";

function group(id: string, overrides: Partial<MatrixGroup> = {}): MatrixGroup {
  return {
    archivedAt: null,
    assetCount: 0,
    classes: [{ assetClass: InvestmentAssetClass.BR_STOCK, isDefault: true }],
    id,
    kind: "WEIGHTED",
    name: id,
    position: 0,
    questions: [],
    weight: 1,
    ...overrides,
  };
}

const groups = [
  group("a"),
  group("b", {
    classes: [
      { assetClass: InvestmentAssetClass.BR_REIT, isDefault: false },
      { assetClass: InvestmentAssetClass.BR_STOCK, isDefault: false },
    ],
  }),
  group("c", { archivedAt: "2026-12-01T00:00:00Z" }),
];

describe("matrix model", () => {
  it("SHOULD count the active groups per class AND the archived ones", () => {
    expect(countsByClass(groups)).toMatchObject({
      all: 2,
      archived: 1,
      byClass: { BR_REIT: 1, BR_STOCK: 2, PRIVATE: 0 },
    });
  });

  it("SHOULD filter by class, all AND archived", () => {
    expect(filterGroups(groups, ALL_CLASSES).map((item) => item.id)).toEqual([
      "a",
      "b",
    ]);
    expect(
      filterGroups(groups, InvestmentAssetClass.BR_REIT).map((item) => item.id),
    ).toEqual(["b"]);
    expect(
      filterGroups(groups, ARCHIVED_FILTER).map((item) => item.id),
    ).toEqual(["c"]);
  });

  it("SHOULD move a group up or down AND keep the order at the edges", () => {
    expect(moveGroup(groups, "b", -1)).toEqual(["b", "a"]);
    expect(moveGroup(groups, "a", 1)).toEqual(["b", "a"]);
    expect(moveGroup(groups, "a", -1)).toEqual(["a", "b"]);
    expect(moveGroup(groups, "zzz", 1)).toEqual(["a", "b"]);
  });

  it("SHOULD read the kind AND the default classes", () => {
    expect(isEliminatory("ELIMINATORY")).toBe(true);
    expect(isEliminatory("WEIGHTED")).toBe(false);
    expect(defaultClassLabels(groups[0] as MatrixGroup)).toEqual(["BR_STOCK"]);
  });
});
