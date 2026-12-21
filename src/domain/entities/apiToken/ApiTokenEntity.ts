import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 165: same values as the API.
export enum ApiTokenExpiryIn {
  DAYS_90 = "DAYS_90",
  NEVER = "NEVER",
  YEAR_1 = "YEAR_1",
}

export enum ApiTokenScope {
  FINANCE_INBOX_CREATE = "FINANCE_INBOX_CREATE",
}

export enum ApiTokenState {
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  NO_ACCESS = "NO_ACCESS",
  REVOKED = "REVOKED",
}

interface CreatedApiTokenEntity {
  item: ApiTokenEntity;
  // Raw `lpt_...` value: returned once by the API and never stored.
  token: string;
}

interface IApiTokenEntity {
  createdAt: string;
  // Spec 166 FR 12: where an item goes when its `source` matches no account or card (one of the two).
  defaultAccountId?: null | string;
  defaultCreditCardId?: null | string;
  expiresAt: null | string;
  id: string;
  lastUsedAt: null | string;
  name: string;
  owner: OwnerType;
  ownerId: string;
  ownerName: null | string;
  prefix: string;
  scope: ApiTokenScope;
  state: ApiTokenState;
}

class ApiTokenEntity implements IApiTokenEntity {
  createdAt: string;
  defaultAccountId: null | string;
  defaultCreditCardId: null | string;
  expiresAt: null | string;
  id: string;
  lastUsedAt: null | string;
  name: string;
  owner: OwnerType;
  ownerId: string;
  ownerName: null | string;
  prefix: string;
  scope: ApiTokenScope;
  state: ApiTokenState;

  constructor(params: IApiTokenEntity) {
    this.createdAt = params.createdAt;
    this.defaultAccountId = params.defaultAccountId ?? null;
    this.defaultCreditCardId = params.defaultCreditCardId ?? null;
    this.expiresAt = params.expiresAt;
    this.id = params.id;
    this.lastUsedAt = params.lastUsedAt;
    this.name = params.name;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.ownerName = params.ownerName;
    this.prefix = params.prefix;
    this.scope = params.scope;
    this.state = params.state;
  }
}

export type { CreatedApiTokenEntity, IApiTokenEntity };
export default ApiTokenEntity;
