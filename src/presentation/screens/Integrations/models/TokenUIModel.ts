import OwnerDTO from "@application/dto/user/OwnerDTO";
import { Tone } from "@components/utils/tones";
import ApiTokenEntity, {
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

const DAY_MS = 86_400_000;
const TOKEN_VALUE_PREFIX = "lpt_";

const STATE: Record<ApiTokenState, { key: TranslationKeys; tone: Tone }> = {
  ACTIVE: {
    key: "configurations.integrations.state.ACTIVE",
    tone: "income",
  },
  EXPIRED: {
    key: "configurations.integrations.state.EXPIRED",
    tone: "neutral",
  },
  NO_ACCESS: {
    key: "configurations.integrations.state.NO_ACCESS",
    tone: "warning",
  },
  REVOKED: {
    key: "configurations.integrations.state.REVOKED",
    tone: "expense",
  },
};

interface TokenModelContext {
  languageTag: string;
  owners: OwnerDTO[];
}

// Spec 165 FR 22: one API token as the Integrations card shows it (state, prefix, scope, owner, last use, expiry).
class TokenUIModel {
  get expiresAtText() {
    return this.token.expiresAt
      ? formatDate(this.token.expiresAt, this.context.languageTag)
      : undefined;
  }

  get expiryLabelKey(): TranslationKeys | undefined {
    if (!this.token.expiresAt) {
      return undefined;
    }

    return expiryLabelKey(this.token.createdAt, this.token.expiresAt);
  }

  get id() {
    return this.token.id;
  }

  get lastUsedText() {
    return this.token.lastUsedAt
      ? formatDateTime(this.token.lastUsedAt, this.context.languageTag)
      : undefined;
  }

  get name() {
    return this.token.name;
  }

  get noAccessReasonKey(): TranslationKeys | undefined {
    if (this.token.state !== ApiTokenState.NO_ACCESS) {
      return undefined;
    }

    return this.token.owner === OwnerType.FAMILY
      ? "configurations.integrations.noAccessReason"
      : "configurations.integrations.noAccessReasonMissing";
  }

  get ownerKey(): TranslationKeys | undefined {
    return this.ownerText
      ? undefined
      : "configurations.integrations.ownerUnavailable";
  }

  get ownerText() {
    if (this.token.ownerName) {
      return this.token.ownerName;
    }

    return this.context.owners.find((owner) => owner.id === this.token.ownerId)
      ?.name;
  }

  get prefixText() {
    return `${TOKEN_VALUE_PREFIX}${this.token.prefix}…`;
  }

  get scopeLabelKey(): TranslationKeys {
    return `configurations.integrations.scope.${this.token.scope}`;
  }

  get stateLabelKey(): TranslationKeys {
    return STATE[this.token.state].key;
  }

  get stateTone(): Tone {
    return STATE[this.token.state].tone;
  }

  get value() {
    return this.token;
  }

  constructor(
    private readonly token: ApiTokenEntity,
    private readonly context: TokenModelContext,
  ) {}
}

function expiryLabelKey(createdAt: string, expiresAt: string): TranslationKeys {
  const days =
    (new Date(expiresAt).getTime() - new Date(createdAt).getTime()) / DAY_MS;

  return Number.isFinite(days) && days > 0 && days <= 180
    ? "configurations.integrations.expiryOption.DAYS_90"
    : "configurations.integrations.expiryOption.YEAR_1";
}

function formatDate(iso: string, languageTag: string): string | undefined {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(iso: string, languageTag: string): string | undefined {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export { formatDate, formatDateTime };
export default TokenUIModel;
