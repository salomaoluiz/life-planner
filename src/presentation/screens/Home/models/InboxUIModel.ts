import AccountDTO from "@application/dto/financial/AccountDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import originLine, {
  OriginLine,
} from "@screens/Financial/Inbox/models/originLine";
import {
  originKey,
  originOfItem,
  upcomingOnlyOrigins,
} from "@screens/Financial/utils/inboxOrigins";
import { dayMonth } from "@screens/Financial/utils/upcomingFormat";

export const INBOX_GROUP_MAX_ROWS = 3;

// Spec 172 FR 13: an origin with upcoming items and nothing open right now: a dashed card with its next item.
export interface InboxUpcomingOnlyCard {
  amount: number;
  dateText: string;
  key: string;
  line: OriginLine;
  origin: UpcomingInboxOriginEntity;
}

// Spec 165 FR 33: the "To record · N" group at the top of the Home upcoming card (up to 3 rows).
class InboxGroupUIModel {
  get count() {
    return this.dto.count;
  }
  get hasMore() {
    return this.dto.count > INBOX_GROUP_MAX_ROWS;
  }

  // The group stays visible with only upcoming cards; its counter is still the open items only (acceptance 12).
  get isEmpty() {
    return this.dto.count === 0 && this.upcomingOnly.length === 0;
  }

  get rows() {
    return this.dto.items
      .slice(0, INBOX_GROUP_MAX_ROWS)
      .map(
        (item) => new InboxRowUIModel(item, this.accounts, this.languageTag),
      );
  }

  // Up to the cards left of the cap of 3 (rows + upcoming-only cards).
  get upcomingOnly(): InboxUpcomingOnlyCard[] {
    return upcomingOnlyOrigins(this.dto.upcomingOrigins, this.dto.items)
      .slice(
        0,
        Math.max(
          INBOX_GROUP_MAX_ROWS - Math.min(this.dto.count, INBOX_GROUP_MAX_ROWS),
          0,
        ),
      )
      .map((origin) => ({
        amount: origin.next?.amount ?? 0,
        dateText: dayMonth(origin.next?.date ?? "", this.languageTag),
        key: originKey(origin.source, origin.originId),
        line: originLine(origin, this.languageTag),
        origin,
      }));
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

  // The "+N upcoming" line of an open row: only the first row of each origin carries it.
  lineFor(row: InboxRowUIModel): null | OriginLine {
    const origin = originOfItem(row.value);

    if (!origin) {
      return null;
    }
    const key = originKey(origin.source, origin.originId);
    const first = this.dto.items.find((candidate) => {
      const other = originOfItem(candidate);

      return other && originKey(other.source, other.originId) === key;
    });
    const upcoming = this.dto.upcomingOrigins.find(
      (entry) => originKey(entry.source, entry.originId) === key,
    );

    return first?.id === row.id && upcoming
      ? originLine(upcoming, this.languageTag)
      : null;
  }
}

export class InboxRowUIModel {
  get accountName() {
    return this.accounts.find((account) => account.id === this.item.accountId)
      ?.name;
  }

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

  // Spec 172: the destination account of an upcoming goal transfer.
  get destinationName() {
    return this.accounts.find(
      (account) => account.id === (this.item.toAccountId ?? this.item.assetId),
    )?.name;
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
