import {
  AccountStatus,
  AccountType,
  DEFAULT_ACCOUNT_TYPE,
  toAccountType,
} from "@domain/entities/financial/AccountEntity";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
  toCurrencyCode,
} from "@domain/entities/financial/Currency";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { centsToDecimal, decimalToCents } from "./money";

interface IAccountModel {
  balance: number;
  currency?: CurrencyCode;
  icon: string;
  id: string;
  inboxAmount?: number;
  inboxCount?: number;
  isFavorite?: boolean;
  name: string;
  owner: OwnerType;
  ownerId: string;
  projectedBalance?: number;
  status: AccountStatus;
  type?: AccountType;
}

class AccountModel implements IAccountModel {
  balance: number;
  currency: CurrencyCode;
  icon: string;
  id: string;
  // Spec 166: net amount (decimal) and count of the open "To record" items inside `projectedBalance`.
  inboxAmount: number;
  inboxCount: number;
  isFavorite: boolean;
  name: string;
  owner: OwnerType;
  ownerId: string;
  projectedBalance: number;
  status: AccountStatus;
  type: AccountType;

  constructor(params: IAccountModel) {
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.id = params.id;
    this.balance = params.balance;
    this.icon = params.icon;
    this.inboxAmount = params.inboxAmount ?? 0;
    this.inboxCount = params.inboxCount ?? 0;
    this.isFavorite = params.isFavorite ?? false;
    this.name = params.name;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.projectedBalance = params.projectedBalance ?? params.balance;
    this.status = params.status;
    this.type = params.type ?? DEFAULT_ACCOUNT_TYPE;
  }

  static fromJSON(data: Record<string, unknown>): AccountModel {
    const balance = centsToDecimal(Number(data.balance));

    return new AccountModel({
      balance,
      currency: toCurrencyCode(data.currency),
      icon: data.icon as string,
      id: data.id as string,
      inboxAmount: centsToDecimal(Number(data.inboxAmount ?? 0)),
      inboxCount: Number(data.inboxCount ?? 0),
      isFavorite: data.isFavorite === true,
      name: data.name as string,
      owner: data.owner as OwnerType,
      ownerId: data.ownerId as string,
      projectedBalance:
        data.projectedBalance === undefined || data.projectedBalance === null
          ? balance
          : centsToDecimal(Number(data.projectedBalance)),
      status: data.status as AccountStatus,
      type: toAccountType(data.type),
    });
  }

  // Same shape as the API: also what the repository cache stores.
  toJSON() {
    return {
      balance: decimalToCents(this.balance),
      currency: this.currency,
      icon: this.icon,
      id: this.id,
      inboxAmount: decimalToCents(this.inboxAmount),
      inboxCount: this.inboxCount,
      isFavorite: this.isFavorite,
      name: this.name,
      owner: this.owner,
      ownerId: this.ownerId,
      projectedBalance: decimalToCents(this.projectedBalance),
      status: this.status,
      type: this.type,
    };
  }
}

export default AccountModel;
