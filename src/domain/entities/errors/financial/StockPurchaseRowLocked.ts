import BusinessError from "@domain/entities/errors/common/BusinessError";

// A stock purchase posting changes only through the purchase (422 TRANSACTION_FROM_STOCK_PURCHASE, spec 120).
class StockPurchaseRowLocked extends BusinessError {
  constructor() {
    super();
    this.name = "StockPurchaseRowLocked";
  }
}

export default StockPurchaseRowLocked;
