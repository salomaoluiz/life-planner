import BusinessError from "@domain/entities/errors/common/BusinessError";

// A brand write the API refused (spec 133): `BRAND_DUPLICATE`, `LAST_BRAND`, `BRAND_HAS_LOTS`, `BRAND_REQUIRED`,
// `ROW_BRAND_REQUIRED` (with the row ids), `MERGE_OWNER_MISMATCH`, `MERGE_UNIT_MISMATCH`.
class StockBrandRule extends BusinessError {
  reason?: string;
  rowIds: string[];

  constructor(code?: string, rowIds: string[] = []) {
    super();
    this.name = "StockBrandRule";
    this.reason = code;
    this.rowIds = rowIds;
  }
}

export default StockBrandRule;
