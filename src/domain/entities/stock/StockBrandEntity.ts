// Spec 133: the level under the item that holds barcodes, price and price history; every lot belongs to one brand.
// The stock list carries only id/name/description/isDefault/archived; the detail adds the rest.
export interface StockBrandEntity {
  archived: boolean;
  barcodes: string[];
  description?: string;
  estimatedUnitPriceCents?: number;
  id: string;
  isDefault: boolean;
  name: string;
  notes?: string;
  quantity?: number;
}

export interface StockBrandMarketPrice {
  latest: StockBrandPoint;
  marketId: string;
  marketName: string;
  series: StockBrandPoint[];
}

// Spec 133 FR 26: the prices of one brand ("Marcas" cards): the last price in up to 3 markets, the "Mais barata" badge
// and the series of the last 6 months (one point per purchase).
export interface StockBrandPoint {
  date: Date;
  unitPriceCents: number;
}

// Spec 133 FR 16: the latest price of a brand (in a market) as the shopping list shows it.
export interface StockBrandPriceHint {
  brandId: string;
  cheapest: boolean;
  date: Date;
  label: string;
  marketId: string;
  marketName: string;
  unitPriceCents: number;
}

export interface StockBrandPrices {
  brandId: string;
  cheapest: boolean;
  lastPurchaseDate?: Date;
  markets: StockBrandMarketPrice[];
  series: StockBrandPoint[];
}

// Spec 133 FR 31: a group of similar items the assistant proposes to merge.
export interface StockGroupItem {
  id: string;
  idealQuantity?: number;
  minQuantity?: number;
  name: string;
  quantity: number;
  unit: string;
}

export interface StockGroupSuggestion {
  idealQuantity?: number;
  items: StockGroupItem[];
  key: string;
  minQuantity?: number;
  suggestedName: string;
  sumIdealQuantity?: number;
  sumMinQuantity?: number;
}

// Spec 133 FR 9: the lot the consume action takes first (open lots first, then the earliest expiration).
export interface StockNextLot {
  brandId: string;
  expirationDate?: Date;
  lotId: string;
  openedAt?: Date;
}

export interface StockSimilarItem {
  description: string;
  id: string;
  unit: string;
}
