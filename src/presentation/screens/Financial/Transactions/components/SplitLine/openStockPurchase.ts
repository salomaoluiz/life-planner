import { router } from "expo-router";

// Spec 120 FR 40: a split owned by a stock purchase opens the purchase instead of the split form.
function openStockPurchase(id: string) {
  router.push(`/stock/purchases/${id}` as never);
}

export default openStockPurchase;
