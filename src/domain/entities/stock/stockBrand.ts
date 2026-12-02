import { StockBrandEntity } from "@domain/entities/stock/StockBrandEntity";

// Spec 133 FR 2: "Italac · Integral 1 L"; the default brand has no name of its own.
export const DEFAULT_BRAND_LABEL = "Sem marca";

export function activeBrands(brands: StockBrandEntity[]): StockBrandEntity[] {
  return brands.filter((brand) => !brand.archived);
}

// The brand the user types in the create form: only a named brand counts.
export function brandChipIndex(
  brands: StockBrandEntity[],
  brandId: string,
): number {
  return Math.max(
    0,
    brands.findIndex((brand) => brand.id === brandId),
  );
}

export function brandLabel(
  brand: Pick<StockBrandEntity, "description" | "isDefault" | "name">,
  defaultLabel: string = DEFAULT_BRAND_LABEL,
): string {
  if (brand.isDefault) {
    return defaultLabel;
  }

  return brand.description
    ? `${brand.name} · ${brand.description}`
    : brand.name;
}

// FR 4: one active default brand without a barcode: the UI hides every brand part.
export function hideBrands(brands: StockBrandEntity[]): boolean {
  const active = activeBrands(brands);

  return (
    active.length === 1 &&
    active[0].isDefault &&
    active[0].barcodes.length === 0
  );
}

// FR 13: the brand of the most recent ENTRY, else the only/first active brand.
export function preselectBrand(
  brands: StockBrandEntity[],
  lastBrandId?: string,
): StockBrandEntity | undefined {
  const active = activeBrands(brands);

  return active.find((brand) => brand.id === lastBrandId) ?? active[0];
}
