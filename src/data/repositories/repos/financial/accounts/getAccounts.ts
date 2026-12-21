import { Datasources } from "@data/datasource";
import AccountModel from "@data/models/financial/AccountModel";
import AccountEntity from "@domain/entities/financial/AccountEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import cache, { CacheStringKeys } from "@infrastructure/cache";
import { financePreferences } from "@infrastructure/storage";

interface CachedAccounts {
  accounts: Record<string, unknown>[];
  includeInbox: boolean;
}

async function getAccounts(ownerIds: string[], datasources: Datasources) {
  const includeInbox = financePreferences.getIncludeInbox();
  const cached = cache.get<CachedAccounts | null>(
    CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA,
  );

  let accountsModel: AccountModel[] = [];

  // Spec 166: the stored list was read with the switch in the state it carries; another state reads again.
  if (cached && cached.includeInbox === includeInbox) {
    accountsModel = cached.accounts.map((c) => AccountModel.fromJSON(c));
  } else {
    accountsModel =
      await datasources.financialAccountDatasource.getAccounts(ownerIds);
    cache.set<CachedAccounts>(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA, {
      accounts: accountsModel.map((account) => account.toJSON()),
      includeInbox,
    });
  }

  return accountsModel.map(
    (account) =>
      new AccountEntity({
        balance: account.balance,
        currency: account.currency,
        icon: account.icon,
        id: account.id,
        inboxAmount: account.inboxAmount,
        inboxCount: account.inboxCount,
        isFavorite: account.isFavorite,
        name: account.name,
        owner: OwnerType[account.owner],
        ownerId: account.ownerId,
        projectedBalance: account.projectedBalance,
        status: account.status,
        type: account.type,
      }),
  );
}

export default getAccounts;
