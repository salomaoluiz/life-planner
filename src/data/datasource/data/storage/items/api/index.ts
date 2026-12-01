import { StockDatasource } from "@data/repositories/repos/stock/stockDatasource";

import createStockItem from "./createStockItem";
import deleteStockItem from "./deleteStockItem";
import getStockItem from "./getStockItem";
import getStockItems from "./getStockItems";
import { purchaseApiDatasource } from "./purchases";
import {
  addShoppingListRow,
  createShoppingList,
  deleteShoppingListRow,
  getRestockSummary,
  getShoppingList,
  getShoppingLists,
  updateShoppingList,
  updateShoppingListRow,
} from "./shoppingLists";
import {
  getAiUsage,
  lookupStockBarcode,
  suggestStockItem,
} from "./stockBarcode";
import {
  createStockBrand,
  deleteStockBrand,
  dismissStockGroup,
  getStockBrandPrices,
  getStockGroupSuggestions,
  mergeStockItems,
  splitStockBrand,
  updateStockBrand,
} from "./stockBrands";
import {
  createStockCategory,
  createStockCategorySuggestions,
  createStockLocation,
  createStockLocationSuggestions,
  deleteStockCategory,
  deleteStockLocation,
  getStockCategories,
  getStockLocations,
  updateStockCategory,
  updateStockLocation,
} from "./stockCatalog";
import {
  dismissLeftover,
  getConsumptionWeeks,
  getWaste,
} from "./stockForecast";
import {
  createStockMovement,
  getOwnerChangePreview,
  getStockMovements,
  suggestStockItems,
} from "./stockMovements";
import {
  getFrequentStockItems,
  getStockLocation,
  setStockGestureExpiration,
  undoStockGesture,
} from "./stockQuick";
import updateStockItem from "./updateStockItem";

const stockApiDatasource: StockDatasource = {
  ...purchaseApiDatasource,
  addShoppingListRow,
  createShoppingList,
  createStockBrand,
  createStockCategory,
  createStockCategorySuggestions,
  createStockItem,
  createStockLocation,
  createStockLocationSuggestions,
  createStockMovement,
  deleteShoppingListRow,
  deleteStockBrand,
  deleteStockCategory,
  deleteStockItem,
  deleteStockLocation,
  dismissLeftover,
  dismissStockGroup,
  getAiUsage,
  getConsumptionWeeks,
  getFrequentStockItems,
  getOwnerChangePreview,
  getRestockSummary,
  getShoppingList,
  getShoppingLists,
  getStockBrandPrices,
  getStockCategories,
  getStockGroupSuggestions,
  getStockItem,
  getStockItems,
  getStockLocation,
  getStockLocations,
  getStockMovements,
  getWaste,
  lookupStockBarcode,
  mergeStockItems,
  setStockGestureExpiration,
  splitStockBrand,
  suggestStockItem,
  suggestStockItems,
  undoStockGesture,
  updateShoppingList,
  updateShoppingListRow,
  updateStockBrand,
  updateStockCategory,
  updateStockItem,
  updateStockLocation,
};

export default stockApiDatasource;
