import StockMovementModel from "@data/models/stock/StockMovementModel";
import { StockMovementReasons } from "@domain/entities/stock/StockMovementEntity";

import { toStockMovementEntity } from "./toStockEntity";

const row = {
  createdAt: "2026-12-24T10:00:00.000Z",
  id: "m-1",
  lotId: "l-1",
  quantity: -0.2,
  type: "CONSUME",
};

it("SHOULD keep the ROUTINE reason AND the routine of the movement", () => {
  const entity = toStockMovementEntity(
    StockMovementModel.fromJSON({
      ...row,
      reason: "ROUTINE",
      routine: { deleted: true },
    }),
  );

  expect(entity.reason).toBe(StockMovementReasons.ROUTINE);
  expect(entity.routine).toEqual({ deleted: true });
});

it("SHOULD read a reason the app does not know as OTHER", () => {
  expect(
    toStockMovementEntity(
      StockMovementModel.fromJSON({ ...row, reason: "FROM_THE_FUTURE" }),
    ).reason,
  ).toBe(StockMovementReasons.OTHER);
});

it("SHOULD leave an absent reason absent", () => {
  expect(
    toStockMovementEntity(StockMovementModel.fromJSON(row)).reason,
  ).toBeUndefined();
});
