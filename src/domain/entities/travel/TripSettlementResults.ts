import { TripSettlement } from "@domain/entities/travel/TripSettlementEntities";
import { TripSplit } from "@domain/entities/travel/TripSplitEntities";

// Spec 160: every settlement write answers the settlement(s) and the split summary after it.
export interface SettlementWaiveResult {
  items: TripSettlement[];
  split: TripSplit;
}
export interface SettlementWriteResult {
  item: TripSettlement;
  split: TripSplit;
}
