import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { Tone } from "@components/utils/tones";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { FinanceInboxSource } from "@domain/entities/financial/FinancialInboxItemEntity";
import { TranslationKeys } from "@presentation/i18n/types";

export interface InboxGroupUIModel {
  key: string;
  rows: InboxItemUIModel[];
  title?: string;
  titleKey?: TranslationKeys;
}

export interface InboxModelContext {
  accounts: AccountDTO[];
  cards: CreditCardDTO[];
  languageTag: string;
  owners: OwnerDTO[];
}

// Spec 165 FR 34: open items grouped "Reinvestment" first, then by date (the API sends date ascending).
class InboxUIModel {
  get count() {
    return this.dto.count;
  }

  get currency(): CurrencyCode {
    return DEFAULT_CURRENCY;
  }

  get groups(): InboxGroupUIModel[] {
    return this.builtGroups;
  }

  get inTotal() {
    return this.builtIn;
  }

  get isEmpty() {
    return this.builtRows.length === 0;
  }

  get outTotal() {
    return this.builtOut;
  }

  // Any item of an archived family is read-only (spec 042): the notice is shown and its row has no actions.
  get readOnly() {
    return this.builtRows.some((row) => row.readOnly);
  }

  get rows(): InboxItemUIModel[] {
    return this.builtRows;
  }

  private readonly builtGroups: InboxGroupUIModel[];

  private readonly builtIn: number;

  private readonly builtOut: number;

  private readonly builtRows: InboxItemUIModel[];

  private readonly dto: InboxListDTO;

  constructor(dto: InboxListDTO, context: InboxModelContext) {
    const rows = dto.items.map((item) => new InboxItemUIModel(item, context));
    const groups: InboxGroupUIModel[] = [];
    const reinvestment = rows.filter((row) => row.source === "REINVESTMENT");

    if (reinvestment.length > 0) {
      groups.push({
        key: "reinvestment",
        rows: reinvestment,
        titleKey: "financial.inbox.source.reinvestment",
      });
    }
    const byDate = new Map<string, InboxItemUIModel[]>();

    rows
      .filter((row) => row.source !== "REINVESTMENT")
      .forEach((row) => {
        const key = localDateKey(dateOf(row.value.date));
        const current = byDate.get(key);

        if (current) {
          current.push(row);
        } else {
          byDate.set(key, [row]);
        }
      });
    [...byDate.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .forEach(([key, groupRows]) => {
        groups.push({
          key: `date-${key}`,
          rows: groupRows,
          title: formatGroupTitle(groupRows[0].value.date, context.languageTag),
        });
      });

    this.builtGroups = groups;
    this.builtIn = rows
      .filter((row) => row.amountType === "INCOME")
      .reduce((sum, row) => sum + row.amount, 0);
    this.builtOut = rows
      .filter((row) => row.amountType === "EXPENSE")
      .reduce((sum, row) => sum + row.amount, 0);
    this.builtRows = rows;
    this.dto = dto;
  }
}

export class InboxItemUIModel {
  get amount() {
    return this.item.amount;
  }

  get amountType() {
    return this.item.kind === "INCOME"
      ? ("INCOME" as const)
      : ("EXPENSE" as const);
  }

  get chipKey(): TranslationKeys | undefined {
    if (this.item.source === "REINVESTMENT") {
      return "financial.inbox.source.reinvestment";
    }
    if (this.item.source === "FINANCING") {
      return "financial.inbox.source.financing";
    }

    return this.item.tokenName ? undefined : "financial.inbox.source.api";
  }

  get chipText() {
    if (this.item.source === "REINVESTMENT") {
      return undefined;
    }

    return this.item.tokenName ?? undefined;
  }

  get currency() {
    return this.item.currency;
  }

  get dateText() {
    return formatDay(this.item.date, this.context.languageTag);
  }

  get description() {
    return this.item.description;
  }

  // The suggested card/account when its name is known, else the raw text sent by the automation.
  get detailText() {
    if (this.item.creditCardId) {
      const card = this.context.cards.find(
        (candidate) => candidate.id === this.item.creditCardId,
      );

      if (card) {
        return card.title;
      }
    }
    if (this.item.accountId) {
      const account = this.context.accounts.find(
        (candidate) => candidate.id === this.item.accountId,
      );

      if (account) {
        return account.name;
      }
    }

    return this.item.sourceText ?? undefined;
  }

  get icon() {
    return this.item.kind === "INCOME" ? "arrow-up" : "arrow-down";
  }

  get id() {
    return this.item.id;
  }

  get missingFxCount() {
    return this.item.missingFxCount;
  }

  get readOnly() {
    return this.archivedOwnerIds.has(this.item.ownerId);
  }

  get source(): FinanceInboxSource {
    return this.item.source;
  }

  get sourceTone(): Tone {
    return this.item.source === "REINVESTMENT" ? "accent" : "neutral";
  }

  get subtitle() {
    const detail = this.detailText;
    const parts = detail ? [this.dateText, detail] : [this.dateText];

    return parts.join(" · ");
  }

  get tone() {
    return this.item.kind === "INCOME"
      ? ("income" as const)
      : ("expense" as const);
  }

  get value() {
    return this.item;
  }

  private readonly archivedOwnerIds: Set<string>;

  private readonly context: InboxModelContext;

  private readonly item: InboxItemDTO;

  constructor(item: InboxItemDTO, context: InboxModelContext) {
    this.archivedOwnerIds = new Set(
      context.owners.filter((owner) => owner.archived).map((owner) => owner.id),
    );
    this.context = context;
    this.item = item;
  }
}

function dateOf(iso: string) {
  return new Date(iso);
}

function formatDay(iso: string, languageTag: string) {
  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
  }).format(dateOf(iso));
}

function formatGroupTitle(iso: string, languageTag: string) {
  const date = dateOf(iso);
  const weekday = new Intl.DateTimeFormat(languageTag, {
    weekday: "short",
  }).format(date);
  const month = new Intl.DateTimeFormat(languageTag, {
    month: "short",
  }).format(date);

  return `${weekday}, ${date.getDate()} ${month}`;
}

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default InboxUIModel;
