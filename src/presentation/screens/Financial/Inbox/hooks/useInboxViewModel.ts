import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { InboxItemNotOpen } from "@domain/entities/errors";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { refetchStaleFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import { isArchivedOwner } from "@screens/Financial/models/ownerOptions";
import { openInboxRecordModal } from "@screens/Financial/Transactions/pending/openTransactionModal";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";

import InboxUIModel, { InboxGroupUIModel } from "../models/InboxUIModel";

export interface InboxToast {
  durationMs: number;
  itemId?: string;
  messageKey: TranslationKeys;
  params?: Record<string, unknown>;
  undoable?: boolean;
}

export type InboxVM = ReturnType<typeof useInboxViewModel>;

const INBOX_PATH = "/financial/inbox";

async function fetchInbox(ownerIds: string[]) {
  return useCases.getFinancialInboxItemsUseCase.execute({ ownerIds });
}

async function fetchInboxAccounts(ownerIds: string[]) {
  return useCases.getFinancialAccountsUseCase.execute(ownerIds);
}

async function fetchInboxCards(ownerIds: string[]) {
  return useCases.getFinancialCreditCardsUseCase.execute(ownerIds);
}

export { fetchInbox, fetchInboxAccounts, fetchInboxCards };
export default useInboxViewModel;

function useInboxViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<InboxToast>();

  const owners = useOwners();
  const ownerList = owners.data ?? [];
  const ownerIds = ownerList.map((owner) => owner.id);
  const ownersKey = ownerIds.join(",");
  const ownersReady = !!owners.data;

  const inbox = useQuery<InboxListDTO>({
    cacheKey: financeKeys.inbox.list(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchInbox(ownerIds),
  });
  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchInboxAccounts(ownerIds),
  });
  const cards = useQuery<CreditCardDTO[]>({
    cacheKey: financeKeys.creditCards.raw(ownersKey),
    enabled: ownersReady,
    fetch: async () => fetchInboxCards(ownerIds),
  });

  // Returning from the record modal (or any other screen) refreshes what went stale: a saved transaction
  // invalidates the inbox root and accounts/cards (spec 165 F2).
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([
        [useCases.getOwnersUseCase.uniqueName],
        financeKeys.inbox.all(),
        financeKeys.accounts.all(),
        financeKeys.creditCards.all(),
      ]);
    }
  }, [isFocused]);

  const model = useMemo(
    () =>
      inbox.data
        ? new InboxUIModel(inbox.data, {
            accounts: accounts.data ?? [],
            cards: cards.data ?? [],
            languageTag,
            owners: ownerList,
          })
        : undefined,
    [inbox.data, accounts.data, cards.data, ownerList, languageTag],
  );

  const ownersFailed = !!owners.error && !owners.data;
  const inboxFailed = !!inbox.error && !inbox.data;
  const isError = ownersFailed || inboxFailed;
  const isLoading = !isError && !model;

  function isReadOnlyItem(item: InboxItemDTO) {
    return isArchivedOwner(ownerList, item.ownerId);
  }

  async function onRefresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([
        owners.refetch(),
        inbox.refetch(),
        accounts.refetch(),
        cards.refetch(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  async function onRetry() {
    if (ownersFailed) {
      await owners.refetch();

      return;
    }
    await inbox.refetch();
  }

  function onRecord(item: InboxItemDTO) {
    if (isReadOnlyItem(item)) {
      return;
    }
    openInboxRecordModal(item, INBOX_PATH);
  }

  async function onDiscard(item: InboxItemDTO) {
    if (isReadOnlyItem(item)) {
      return;
    }
    setToast(undefined);
    try {
      await useCases.discardFinancialInboxItemUseCase.execute({
        id: item.id,
      });
      await invalidateInbox();
      setToast({
        durationMs: 5000,
        itemId: item.id,
        messageKey: "financial.inbox.discarded",
        undoable: true,
      });
    } catch (error) {
      if (error instanceof InboxItemNotOpen) {
        await invalidateInbox();
      }
      setToast({
        durationMs: 3000,
        messageKey:
          getFinancialErrorMessageKey(error) ?? "common.errors.generic",
      });
    }
  }

  async function onUndo() {
    const itemId = toast?.itemId;

    if (!itemId) {
      return;
    }
    setToast(undefined);
    try {
      await useCases.restoreFinancialInboxItemUseCase.execute({ id: itemId });
      await invalidateInbox();
      setToast({
        durationMs: 3000,
        messageKey: "financial.inbox.restored",
      });
    } catch (error) {
      // A 409 (already restored elsewhere) means the server state moved: refresh so the list matches it.
      await invalidateInbox();
      setToast({
        durationMs: 3000,
        messageKey:
          getFinancialErrorMessageKey(error) ?? "common.errors.generic",
      });
    }
  }

  function onIntegrationsPress() {
    router.push("/integrations" as never);
  }

  return {
    count: model?.count ?? 0,
    currency: (model?.currency ?? DEFAULT_CURRENCY) as CurrencyCode,
    groups: (model?.groups ?? []) as InboxGroupUIModel[],
    inTotal: model?.inTotal ?? 0,
    isEmpty: !!model && model.isEmpty,
    isError,
    isLoading,
    isRefreshing,
    onDiscard,
    onIntegrationsPress,
    onRecord,
    onRefresh,
    onRetry,
    onToastHide: () => setToast(undefined),
    onUndo,
    outTotal: model?.outTotal ?? 0,
    readOnly: model?.readOnly ?? false,
    toast,
  };
}
