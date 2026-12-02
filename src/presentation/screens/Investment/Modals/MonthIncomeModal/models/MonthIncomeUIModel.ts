import { InvestmentIncomeStatus } from "@domain/entities/investment/enums";
import {
  InvestmentIncome,
  InvestmentIncomeLookupAsset,
} from "@domain/entities/investment/InvestmentEntities";
import { TranslationKeys } from "@presentation/i18n/types";
import { formatDay } from "@screens/Investment/models/format";

const NO_LABEL = "—";

export interface MonthIncomeRow {
  assetClass?: string;
  assetId: string;
  canConfirm: boolean;
  currency: InvestmentIncome["currency"];
  dateLabel: string;
  id: string;
  label: string;
  netAmount: number;
  recurring: boolean;
  typeKey: TranslationKeys;
}

// Spec 134 FR 11-12: the incomes of the month in three groups, in the order the modal reads them. A row is late when it is
// planned and its payment date is before `today` (the API flag follows its own clock, the modal follows the device's).
class MonthIncomeUIModel {
  get isEmpty() {
    return this.items.length === 0;
  }

  get late() {
    return this.rows(
      (income) => this.isPlanned(income) && this.isPast(income),
      ascending,
    );
  }

  get received() {
    return this.rows(
      (income) => income.status === InvestmentIncomeStatus.RECEIVED,
      descending,
    );
  }

  get toReceive() {
    return this.rows(
      (income) => this.isPlanned(income) && !this.isPast(income),
      ascending,
    );
  }

  private readonly assetsById: Map<string, InvestmentIncomeLookupAsset>;

  constructor(
    private readonly items: InvestmentIncome[],
    assets: InvestmentIncomeLookupAsset[],
    private readonly today: string,
    private readonly localeTag: string,
  ) {
    this.assetsById = new Map(assets.map((asset) => [asset.id, asset]));
  }

  private isPast(income: InvestmentIncome) {
    return income.paymentDate < this.today;
  }

  private isPlanned(income: InvestmentIncome) {
    return income.status === InvestmentIncomeStatus.PLANNED;
  }

  private rows(
    include: (income: InvestmentIncome) => boolean,
    order: (a: InvestmentIncome, b: InvestmentIncome) => number,
  ): MonthIncomeRow[] {
    return this.items
      .filter(include)
      .sort(order)
      .map((income) => {
        const asset = this.assetsById.get(income.assetId);

        return {
          assetClass: asset?.assetClass,
          assetId: income.assetId,
          canConfirm: this.isPlanned(income),
          currency: income.currency,
          dateLabel: formatDay(income.paymentDate, this.localeTag),
          id: income.id,
          label: asset?.ticker ?? asset?.name ?? NO_LABEL,
          netAmount: income.netAmount,
          recurring: income.seriesId !== undefined,
          typeKey: `investment.income.types.${income.type}` as TranslationKeys,
        };
      });
  }
}

function ascending(a: InvestmentIncome, b: InvestmentIncome) {
  return a.paymentDate.localeCompare(b.paymentDate) || a.id.localeCompare(b.id);
}
function descending(a: InvestmentIncome, b: InvestmentIncome) {
  return b.paymentDate.localeCompare(a.paymentDate) || b.id.localeCompare(a.id);
}

export default MonthIncomeUIModel;
