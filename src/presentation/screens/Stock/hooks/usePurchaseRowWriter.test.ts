import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import {
  ApiBusinessError,
  ConnectivityError,
  GenericError,
} from "@domain/entities/errors";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { purchaseQueue } from "@infrastructure/offlineQueue";

import usePurchaseRowWriter from "./usePurchaseRowWriter";

jest.mock("@infrastructure/uuid", () => ({ uuidv4: () => "client-1" }));
jest.mock("@application/useCases", () => ({
  useCases: {
    deletePurchaseRowUseCase: { execute: jest.fn(), uniqueName: "delete" },
    upsertPurchaseRowUseCase: { execute: jest.fn(), uniqueName: "upsert" },
  },
}));
jest.mock("@infrastructure/offlineQueue", () => {
  let snapshot: Array<{ ownerId: string }> = [];

  return {
    purchaseQueue: {
      enqueue: jest.fn((entry: { ownerId: string }) => {
        snapshot = [...snapshot, entry];
      }),
      list: () => snapshot,
      reset: () => {
        snapshot = [];
      },
    },
  };
});

const upsert = jest.mocked(useCases.upsertPurchaseRowUseCase.execute);
const remove = jest.mocked(useCases.deletePurchaseRowUseCase.execute);
const args = {
  flush: jest.fn().mockResolvedValue(undefined),
  onConflict: jest.fn(),
  onFailed: jest.fn(),
  onWritten: jest.fn().mockResolvedValue(undefined),
  purchaseId: "purchase-1",
};
const row = {
  description: "Leite",
  quantity: 1,
  rowId: "row-1",
  unit: StockUnits.UNIT,
  unitPriceCents: 489,
};

function setup() {
  return renderHook(() => usePurchaseRowWriter(args)).result.current;
}

beforeEach(() => {
  jest.clearAllMocks();
  (purchaseQueue as unknown as { reset: () => void }).reset();
  upsert.mockResolvedValue({ convertedToOutside: false, row: {} } as never);
});

it("SHOULD send the row WITH a new client id AND refetch WHEN online", async () => {
  await setup().saveRow(row);

  expect(upsert).toHaveBeenCalledWith(
    expect.objectContaining({
      clientId: "client-1",
      purchaseId: "purchase-1",
      rowId: "row-1",
      unitPriceCents: 489,
    }),
  );
  expect(args.onWritten).toHaveBeenCalled();
  expect(purchaseQueue.enqueue).not.toHaveBeenCalled();
});

it("SHOULD NOT send the description BUT send the unit of a row of the list (spec 137)", async () => {
  await setup().saveRow({ ...row, listRowId: "list-row-1" });

  expect(upsert.mock.calls[0][0]).toMatchObject({
    description: undefined,
    listRowId: "list-row-1",
    unit: StockUnits.UNIT,
  });
});

it("SHOULD queue the write WHEN there is no connection", async () => {
  upsert.mockRejectedValue(new ConnectivityError());

  await setup().saveRow(row);

  expect(purchaseQueue.enqueue).toHaveBeenCalledWith(
    expect.objectContaining({ kind: "PURCHASE_ROW", ownerId: "purchase-1" }),
  );
});

it("SHOULD queue the write AND flush WHEN an earlier write is still queued", async () => {
  upsert.mockRejectedValueOnce(new ConnectivityError());
  const writer = setup();

  await writer.saveRow(row);
  await writer.saveRow({ ...row, rowId: "row-2" });

  expect(purchaseQueue.enqueue).toHaveBeenCalledTimes(2);
  expect(upsert).toHaveBeenCalledTimes(1);
  expect(args.flush).toHaveBeenCalled();
});

it("SHOULD report a failure AND refetch WHEN the API refuses", async () => {
  upsert.mockRejectedValue(
    Object.assign(new GenericError(), {
      context: { error: new ApiBusinessError("no", 422) },
    }),
  );

  await setup().saveRow(row);

  expect(args.onFailed).toHaveBeenLastCalledWith(true);
  expect(args.onWritten).toHaveBeenCalled();
  expect(purchaseQueue.enqueue).not.toHaveBeenCalled();
});

it("SHOULD tell the conflict of a list row taken by someone else", async () => {
  upsert.mockResolvedValue({
    conflict: { purchaseId: "p2", userName: "Ana" },
    convertedToOutside: true,
    row: { description: "Leite" },
  } as never);

  await setup().saveRow(row);

  expect(args.onConflict).toHaveBeenCalledWith("Leite|Ana");
});

it("SHOULD delete the row WITH the purchase id", async () => {
  await setup().removeRow("row-1", "Leite");

  expect(remove).toHaveBeenCalledWith({
    clientId: "client-1",
    purchaseId: "purchase-1",
    rowId: "row-1",
  });
});
