import { financeKeys } from "@application/queryKeys/financeKeys";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { routineRoomKeys } from "@application/queryKeys/routineRoomKeys";
import { useCases } from "@application/useCases";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A routine or task write moves the list, the counts and the detail: everything under the routines root is refetched.
// Spec 185: a mark, a task write and the owner move also move the maintenance list and the room counts.
// Spec 186: a mark (it takes quantities out or puts them back), a task write (its links) and the owner move (it can drop
// links) pass `stock: true` so the stock screens refetch too.
// Spec 187: a link write, and a routine or task rename, delete or archive, pass `finance: true`: the finance lists draw
// the routine chip (name) and the linked rows, so they refetch too. Everything under the routines root (the expenses
// pages, the candidates and `linkedExpenseCount` of the detail) is already covered by the first call.
async function invalidateRoutines(
  options: { finance?: boolean; stock?: boolean } = {},
) {
  await Promise.all([
    invalidateFetcherData(routineKeys.all()),
    invalidateFetcherData(routineRoomKeys.all()),
    ...(options.finance
      ? financeKeys
          .financeListKeys()
          .map(async (key) => invalidateFetcherData(key))
      : []),
    ...(options.stock
      ? stockKeys().map(async (key) => invalidateFetcherData(key))
      : []),
  ]);
}

// Spec 186: the stock reads a routine write moves (the items, the item detail with "Used in routines" and its history,
// and the shopping lists with their routine-based rows).
function stockKeys() {
  return [
    useCases.getStockItemsUseCase.uniqueName,
    useCases.getStockItemUseCase.uniqueName,
    useCases.getStockMovementsUseCase.uniqueName,
    useCases.getShoppingListsUseCase.uniqueName,
    useCases.getShoppingListUseCase.uniqueName,
  ].map((name) => [name]);
}

export default invalidateRoutines;
