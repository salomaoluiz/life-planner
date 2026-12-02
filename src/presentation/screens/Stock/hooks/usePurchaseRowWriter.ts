import { useCases } from "@application/useCases";
import { purchaseQueue, QueueEntry } from "@infrastructure/offlineQueue";
import { uuidv4 } from "@infrastructure/uuid";
import { SaveRowParams } from "@screens/Stock/models/purchaseSheet";
import { classifyFailure } from "@screens/Stock/models/quickMovementErrors";

interface Args {
  // Sends what the queue holds (the purchase screen owns it); the reader leaves it to the screen under it.
  flush?: () => Promise<void>;
  onConflict?: (message: string) => void;
  onFailed: (failed: boolean) => void;
  // Called after a write reached the API (refetch / invalidate the purchase).
  onWritten: () => Promise<unknown>;
  purchaseId: string;
}

// Spec 120 / 136: the one write path of a purchase row, shared by the purchase screen and the reader. A write goes
// straight to the API; no connection (or an earlier write still queued) keeps it in the offline queue.
function usePurchaseRowWriter({
  flush,
  onConflict,
  onFailed,
  onWritten,
  purchaseId,
}: Args) {
  async function write(
    kind: QueueEntry["kind"],
    rowId: string,
    name: string,
    payload: Record<string, unknown>,
    send: (clientId: string) => Promise<void>,
  ) {
    const clientId = uuidv4();
    const entry: QueueEntry = {
      clientId,
      createdAt: Date.now(),
      itemId: rowId,
      itemName: name,
      kind,
      ownerId: purchaseId,
      payload,
    };

    onFailed(false);

    if (purchaseQueue.list().some((queued) => queued.ownerId === purchaseId)) {
      purchaseQueue.enqueue(entry);
      void flush?.();

      return;
    }

    try {
      await send(clientId);
      await onWritten();
    } catch (error) {
      if (classifyFailure(error).kind === "OFFLINE") {
        purchaseQueue.enqueue(entry);
      } else {
        onFailed(true);
        await onWritten();
      }
    }
  }

  async function saveRow(params: SaveRowParams) {
    const { description, rowId, ...rest } = params;
    const payload = {
      ...rest,
      description: rest.listRowId ? undefined : description,
      unit: rest.listRowId ? undefined : rest.unit,
    };

    await write(
      "PURCHASE_ROW",
      rowId,
      description,
      payload,
      async (clientId) => {
        const result = await useCases.upsertPurchaseRowUseCase.execute({
          ...payload,
          clientId,
          purchaseId,
          rowId,
        } as never);

        if (result.conflict) {
          onConflict?.(
            result.conflict.userName
              ? `${result.row.description}|${result.conflict.userName}`
              : result.row.description,
          );
        }
      },
    );
  }

  async function removeRow(rowId: string, name: string) {
    await write("PURCHASE_ROW_DELETE", rowId, name, {}, async (clientId) =>
      useCases.deletePurchaseRowUseCase.execute({
        clientId,
        purchaseId,
        rowId,
      }),
    );
  }

  return { removeRow, saveRow, write };
}

export default usePurchaseRowWriter;
