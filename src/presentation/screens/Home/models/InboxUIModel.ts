import AccountDTO from "@application/dto/financial/AccountDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { TranslationKeys } from "@presentation/i18n/types";

export const INBOX_GROUP_MAX_ROWS = 3;

// Spec 165 FR 33: the "To record · N" group at the top of the Home upcoming card (up to 3 rows).
class InboxGroupUIModel {
  get count() {
    return this.dto.count;
  }
  get hasMore() {
    return this.dto.count > INBOX_GROUP_MAX_ROWS;
  }

  get isEmpty() {
    return this.dto.count === 0;
  }

  get rows() {
    return this.dto.items
      .slice(0, INBOX_GROUP_MAX_ROWS)
      .map(
        (item) => new InboxRowUIModel(item, this.accounts, this.languageTag),
      );
  }

  private readonly accounts: AccountDTO[];

  private readonly languageTag: string;

  constructor(
    private readonly dto: InboxListDTO,
    options: { accounts: AccountDTO[]; languageTag: string },
  ) {
    this.accounts = options.accounts;
    this.languageTag = options.languageTag;
  }
}

export class InboxRowUIModel {
  get amount() {
    return this.item.amount;
  }

  get amountType() {
    return this.item.kind === "INCOME"
      ? ("INCOME" as const)
      : ("EXPENSE" as const);
  }

  get currency() {
    return this.item.currency;
  }

  get dateText() {
    return new Intl.DateTimeFormat(this.languageTag, {
      day: "numeric",
      month: "short",
    }).format(new Date(this.item.date));
  }

  get description() {
    return this.item.description;
  }

  // The card/account of the item when it is known, else the raw source text sent by the automation.
  get detailText() {
    if (this.item.accountId) {
      const account = this.accounts.find(
        (candidate) => candidate.id === this.item.accountId,
      );

      if (account) {
        return account.name;
      }
    }

    return this.item.sourceText ?? undefined;
  }

  // Spec 168: "Pular este mês" replaces "Descartar" on a GOAL item.
  get discardKey(): TranslationKeys {
    return this.item.source === "GOAL"
      ? "financial.goals.skip"
      : "financial.inbox.discard";
  }

  get discardSheetKey(): TranslationKeys {
    return this.item.source === "GOAL"
      ? "financial.goals.skip"
      : "financial.inbox.actionSheet.discard";
  }

  // Spec 168: a GOAL item wears the icon and the color of its goal.
  get icon() {
    if (this.item.source === "GOAL") {
      return this.item.goal?.icon ?? "piggy-bank-outline";
    }

    return this.item.kind === "INCOME" ? "arrow-up" : "arrow-down";
  }

  get iconColor() {
    return this.item.goal?.color ?? undefined;
  }

  get id() {
    return this.item.id;
  }

  get missingFxCount() {
    return this.item.missingFxCount;
  }

  get sourceKey(): TranslationKeys {
    if (this.item.source === "FINANCING") {
      return "financial.inbox.source.financing";
    }
    if (this.item.source === "GOAL") {
      return "financial.inbox.source.goal";
    }

    return this.item.source === "REINVESTMENT"
      ? "financial.inbox.source.reinvestment"
      : "financial.inbox.source.api";
  }

  get sourceText() {
    return this.item.sourceText ?? undefined;
  }

  get tokenName() {
    return this.item.tokenName ?? undefined;
  }

  get tone() {
    if (this.item.source === "GOAL") {
      return "accent" as const;
    }

    return this.item.kind === "INCOME"
      ? ("income" as const)
      : ("expense" as const);
  }

  get value() {
    return this.item;
  }

  constructor(
    private readonly item: InboxItemDTO,
    private readonly accounts: AccountDTO[],
    private readonly languageTag: string,
  ) {}
}

export default InboxGroupUIModel;
