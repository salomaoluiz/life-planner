// Spec 123 FR 27: where the value of a discard came from.
export enum DiscardValueSources {
  ITEM_LAST = "ITEM_LAST",
  LOT = "LOT",
  NONE = "NONE",
}

import { StockMovementRoutine } from "@domain/entities/stock/StockRoutineEntities";

export enum StockMovementReasons {
  EXPIRED = "EXPIRED",
  MANUAL = "MANUAL",
  OTHER = "OTHER",
  PURCHASE = "PURCHASE",
  // Spec 186: taken out by a routine task marked done.
  ROUTINE = "ROUTINE",
  SPOILED = "SPOILED",
}

export enum StockMovementTypes {
  ADJUST = "ADJUST",
  CONSUME = "CONSUME",
  DISCARD = "DISCARD",
  ENTRY = "ENTRY",
  INITIAL = "INITIAL",
  OPEN = "OPEN",
}

interface IStockMovementEntity {
  brandId?: string;
  createdAt: Date;
  currency?: string;
  id: string;
  lotId: string;
  note?: string;
  quantity: number;
  reason?: StockMovementReasons;
  // Spec 186: only on a `ROUTINE` movement.
  routine?: StockMovementRoutine;
  type: StockMovementTypes;
  unitPriceCents?: number;
  // `undefined` = a former member ("Ex-membro").
  user?: { id: string; name: string };
  valueCents?: number;
  valueSource?: DiscardValueSources;
}

class StockMovementEntity {
  brandId?: string;
  createdAt: Date;
  currency?: string;
  id: string;
  lotId: string;
  note?: string;
  quantity: number;
  reason?: StockMovementReasons;
  // Spec 186: only on a `ROUTINE` movement.
  routine?: StockMovementRoutine;
  type: StockMovementTypes;
  unitPriceCents?: number;
  user?: { id: string; name: string };
  valueCents?: number;
  valueSource?: DiscardValueSources;

  constructor(params: IStockMovementEntity) {
    this.brandId = params.brandId;
    this.createdAt = params.createdAt;
    this.currency = params.currency;
    this.id = params.id;
    this.lotId = params.lotId;
    this.note = params.note;
    this.quantity = params.quantity;
    this.reason = params.reason;
    this.routine = params.routine;
    this.type = params.type;
    this.unitPriceCents = params.unitPriceCents;
    this.user = params.user;
    this.valueCents = params.valueCents;
    this.valueSource = params.valueSource;
  }
}

export default StockMovementEntity;
