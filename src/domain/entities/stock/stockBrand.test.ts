import { StockBrandEntity } from "@domain/entities/stock/StockBrandEntity";

import {
  activeBrands,
  brandChipIndex,
  brandLabel,
  hideBrands,
  preselectBrand,
} from "./stockBrand";

function brand(id: string, extra: Partial<StockBrandEntity> = {}) {
  return {
    archived: false,
    barcodes: [],
    id,
    isDefault: false,
    name: `Brand ${id}`,
    ...extra,
  } as StockBrandEntity;
}

describe("brandLabel", () => {
  it("SHOULD join name and description", () => {
    expect(
      brandLabel(brand("a", { description: "Integral 1 L", name: "Italac" })),
    ).toBe("Italac · Integral 1 L");
  });

  it("SHOULD show only the name WHEN there is no description", () => {
    expect(brandLabel(brand("a", { name: "Italac" }))).toBe("Italac");
  });

  it('SHOULD show "Sem marca" (or the given label) for the default brand', () => {
    expect(brandLabel(brand("a", { isDefault: true }))).toBe("Sem marca");
    expect(brandLabel(brand("a", { isDefault: true }), "No brand")).toBe(
      "No brand",
    );
  });
});

describe("hideBrands", () => {
  it("SHOULD hide for the default brand without a code", () => {
    expect(hideBrands([brand("a", { isDefault: true })])).toBe(true);
  });

  it("SHOULD show WHEN the default brand has a code or there are two brands", () => {
    expect(
      hideBrands([brand("a", { barcodes: ["789"], isDefault: true })]),
    ).toBe(false);
    expect(hideBrands([brand("a", { isDefault: true }), brand("b")])).toBe(
      false,
    );
  });

  it("SHOULD ignore archived brands", () => {
    expect(
      hideBrands([
        brand("a", { isDefault: true }),
        brand("b", { archived: true }),
      ]),
    ).toBe(true);
  });
});

describe("preselectBrand / activeBrands / brandChipIndex", () => {
  const brands = [brand("a"), brand("b"), brand("old", { archived: true })];

  it("SHOULD prefer the brand bought last, else the first active one", () => {
    expect(preselectBrand(brands, "b")?.id).toBe("b");
    expect(preselectBrand(brands, "old")?.id).toBe("a");
    expect(preselectBrand([])).toBeUndefined();
  });

  it("SHOULD list only the active brands", () => {
    expect(activeBrands(brands).map((entry) => entry.id)).toEqual(["a", "b"]);
  });

  it("SHOULD give each brand a stable chip index", () => {
    expect(brandChipIndex(brands, "b")).toBe(1);
    expect(brandChipIndex(brands, "unknown")).toBe(0);
  });
});
