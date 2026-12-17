import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { TreeNode } from "@components";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import {
  categoriesOf,
  selectableCategories,
} from "@screens/Financial/models/categoryTree";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import { formatMoney } from "@screens/Investment/models/format";

export interface ReinvestmentAccountOption {
  id: string;
  name: string;
}

export interface ReinvestmentDraft {
  accountId?: null | string;
  categoryId?: null | string;
  enabled?: boolean;
}

export interface ReinvestmentOwnerItem {
  accountId: null | string;
  accounts: ReinvestmentAccountOption[];
  canCreateCategory: boolean;
  categoryId: null | string;
  categoryNodes: TreeNode[];
  disabled: boolean;
  enabled: boolean;
  isLoading: boolean;
  missingFxCount: number;
  ownerId: string;
  ownerKindKey: TranslationKeys;
  ownerName: string;
  previewAmountText: string;
  previewReceivedText: string;
  readOnly: boolean;
}

interface BuildOwnerItemParams {
  accounts: AccountDTO[];
  base: InvestmentReinvestmentSettingsEntity | undefined;
  categories: CategoryDTO[];
  defaultName: string;
  draft?: ReinvestmentDraft;
  localeTag: string;
  owner: OwnerDTO;
  saving: boolean;
}

const NO_ACCOUNT = "";

function accountsFor(
  accounts: AccountDTO[],
  ownerId: string,
  selectedId?: null | string,
): ReinvestmentAccountOption[] {
  const own = accounts.filter((account) => account.ownerId === ownerId);
  const active = own
    .filter((account) => account.status !== "ARCHIVED")
    .sort((a, b) => a.name.localeCompare(b.name));
  const selected = own.find(
    (account) => account.status === "ARCHIVED" && account.id === selectedId,
  );

  return [...active, ...(selected ? [selected] : [])].map((account) => ({
    id: account.id,
    name: account.name,
  }));
}

function activeExpenseCategories(
  categories: CategoryDTO[],
  ownerId: string,
): CategoryDTO[] {
  return categoriesOf(categories, ownerId, CategoryType.EXPENSE).filter(
    (category) => category.status !== "ARCHIVED",
  );
}

function buildReinvestmentOwnerItem(
  params: BuildOwnerItemParams,
): ReinvestmentOwnerItem {
  const { accounts, base, categories, defaultName, draft, localeTag, owner } =
    params;
  const effective = base ? { ...base, ...draft } : undefined;
  const categoryId = effective?.categoryId ?? null;
  const accountId = effective?.accountId ?? null;
  const preview = previewTexts(base, localeTag);

  return {
    accountId,
    accounts: accountsFor(accounts, owner.id, accountId),
    canCreateCategory: canCreateReinvestmentCategory(
      categories,
      owner.id,
      defaultName,
    ),
    categoryId,
    categoryNodes: categoryNodesFor(categories, owner.id, categoryId),
    disabled: owner.archived || params.saving,
    enabled: effective?.enabled ?? false,
    isLoading: !base,
    missingFxCount: preview.missingFxCount,
    ownerId: owner.id,
    ownerKindKey: ownerKindKey(owner.type),
    ownerName: owner.name,
    previewAmountText: preview.amountText,
    previewReceivedText: preview.receivedText,
    readOnly: owner.archived,
  };
}

// The UI offers "Create 'Reinvestment'" only when the owner has no active expense category with that name.
function canCreateReinvestmentCategory(
  categories: CategoryDTO[],
  ownerId: string,
  name: string,
): boolean {
  const target = normalizeName(name);

  return !activeExpenseCategories(categories, ownerId).some(
    (category) => normalizeName(category.name) === target,
  );
}

function categoryNodesFor(
  categories: CategoryDTO[],
  ownerId: string,
  selectedId: null | string | undefined,
): TreeNode[] {
  const own = categoriesOf(categories, ownerId, CategoryType.EXPENSE);

  return toTreeNodes(selectableCategories(own, selectedId ?? undefined));
}

// The category created by "Create \"Reinvestment\"", in the language of the app (spec 165 FR 10).
function defaultCategoryName(localeTag: string): string {
  return localeTag.toLowerCase().startsWith("pt")
    ? "Reinvestimento"
    : "Reinvestment";
}

function dropDraft<T>(
  drafts: Record<string, T>,
  ownerId: string,
): Record<string, T> {
  if (!(ownerId in drafts)) {
    return drafts;
  }
  const next = { ...drafts };
  delete next[ownerId];

  return next;
}

function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase();
}

function ownerKindKey(type: OwnerType): TranslationKeys {
  return type === OwnerType.USER
    ? "investment.settings.reinvestment.kind.personal"
    : "investment.settings.reinvestment.kind.family";
}

function previewTexts(
  base: InvestmentReinvestmentSettingsEntity | undefined,
  localeTag: string,
) {
  return {
    amountText: formatMoney(base?.preview.amountCents ?? 0, "BRL", localeTag),
    missingFxCount: base?.preview.missingFxCount ?? 0,
    receivedText: formatMoney(
      base?.preview.receivedCents ?? 0,
      "BRL",
      localeTag,
    ),
  };
}

// The 422 category/account answers (and every other failure) show their own copy; anything unmapped is the
// reinvestment generic message.
function reinvestmentErrorMessageKey(error: unknown): TranslationKeys {
  const key = getFinancialErrorMessageKey(error);

  if (!key || key === "common.errors.generic") {
    return "investment.settings.reinvestment.errors.generic";
  }

  return key;
}

// Personal first, then the active families by name, then the archived ones (same order as the owner filters).
function sortedReinvestmentOwners(owners: OwnerDTO[]): OwnerDTO[] {
  const personal = owners.filter((owner) => owner.type === OwnerType.USER);
  function byName(a: OwnerDTO, b: OwnerDTO) {
    return a.name.localeCompare(b.name);
  }
  const activeFamilies = owners
    .filter((owner) => owner.type === OwnerType.FAMILY && !owner.archived)
    .sort(byName);
  const archivedFamilies = owners
    .filter((owner) => owner.type === OwnerType.FAMILY && owner.archived)
    .sort(byName);

  return [...personal, ...activeFamilies, ...archivedFamilies];
}

export {
  accountsFor,
  activeExpenseCategories,
  buildReinvestmentOwnerItem,
  canCreateReinvestmentCategory,
  categoryNodesFor,
  defaultCategoryName,
  dropDraft,
  NO_ACCOUNT,
  ownerKindKey,
  previewTexts,
  reinvestmentErrorMessageKey,
  sortedReinvestmentOwners,
};
