import { useEffect, useMemo, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import {
  ApiTokenExpiryIn,
  ApiTokenScope,
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { CreateApiTokenRepositoryParams } from "@domain/repositories/apiToken";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateApiTokens from "@screens/Config/hooks/invalidateApiTokens";
import useActiveOwners from "@screens/Financial/hooks/useActiveOwners";
import {
  buildOwnerChoices,
  personalOwnerId,
} from "@screens/Financial/models/ownerOptions";
import { setPendingCreatedToken } from "@screens/Integrations/modals/createdTokenStore";
import { NO_DESTINATION } from "@screens/Integrations/models/destination";
import integrationsErrorKey from "@screens/Integrations/models/integrationsErrorKey";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export const NAME_MAX_LENGTH = 60;
const EXPIRY_OPTIONS: ApiTokenExpiryIn[] = [
  ApiTokenExpiryIn.NEVER,
  ApiTokenExpiryIn.DAYS_90,
  ApiTokenExpiryIn.YEAR_1,
];

export type CreateTokenVM = ReturnType<typeof useCreateTokenViewModel>;

function isExpiryChoice(value: string): value is ApiTokenExpiryIn {
  return (EXPIRY_OPTIONS as string[]).includes(value);
}

export { isExpiryChoice };
export default useCreateTokenViewModel;

// Spec 165 FR 18-19 / modal layout rule: name (1-60), fixed scope, owner (active owners only), expiry. On success
// the raw token goes to the result modal in memory and the token list is invalidated.
function useCreateTokenViewModel() {
  const { closeModal, replaceModal } = useModalNavigation();
  const owners = useActiveOwners();
  const choices = useMemo(
    () => buildOwnerChoices(owners.data ?? []),
    [owners.data],
  );
  const defaultOwnerId =
    personalOwnerId(owners.data ?? []) ?? choices[0]?.value ?? "";
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState<string>();
  const [expiry, setExpiry] = useState<ApiTokenExpiryIn>(
    ApiTokenExpiryIn.NEVER,
  );
  const [submitted, setSubmitted] = useState(false);
  const [destination, setDestination] = useState(NO_DESTINATION);

  const selectedOwnerId = ownerId ?? defaultOwnerId;
  const ownerIds = (owners.data ?? []).map((owner) => owner.id);
  const accounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw(ownerIds.join(",")),
    enabled: ownerIds.length > 0,
    fetch: async () => useCases.getFinancialAccountsUseCase.execute(ownerIds),
  });
  const cards = useQuery<CreditCardDTO[]>({
    cacheKey: financeKeys.creditCards.raw(ownerIds.join(",")),
    enabled: ownerIds.length > 0,
    fetch: async () =>
      useCases.getFinancialCreditCardsUseCase.execute(ownerIds),
  });
  // Only the active accounts and cards of the chosen owner can receive the items that match no name.
  const destinationOptions = useMemo(
    () => [
      { label: "", value: NO_DESTINATION },
      ...(accounts.data ?? [])
        .filter(
          (account) =>
            account.ownerId === selectedOwnerId && account.status === "ACTIVE",
        )
        .map((account) => ({
          label: account.name,
          value: `account:${account.id}`,
        })),
      ...(cards.data ?? [])
        .filter(
          (card) =>
            card.ownerId === selectedOwnerId && card.status !== "ARCHIVED",
        )
        .map((card) => ({ label: card.title, value: `card:${card.id}` })),
    ],
    [accounts.data, cards.data, selectedOwnerId],
  );
  const trimmedName = name.trim();
  const nameValid =
    trimmedName.length >= 1 && trimmedName.length <= NAME_MAX_LENGTH;
  const canSubmit = nameValid && !!selectedOwnerId;

  const create = useMutation<
    CreateApiTokenRepositoryParams,
    CreatedApiTokenEntity
  >({
    cacheKey: [useCases.createApiTokenUseCase.uniqueName],
    fetch: useCases.createApiTokenUseCase.execute,
  });

  useEffect(() => {
    if (create.status === "success" && create.data) {
      setPendingCreatedToken(create.data);
      void invalidateApiTokens();
      create.reset();
      replaceModal("api_token_created");
    }
  }, [create.status]);

  const formErrorKey: TranslationKeys | undefined = create.error
    ? integrationsErrorKey(create.error)
    : undefined;

  function onSubmit() {
    setSubmitted(true);
    if (!canSubmit || create.isFetching) {
      return;
    }
    create.mutate({
      defaultAccountId: destination.startsWith("account:")
        ? destination.slice("account:".length)
        : undefined,
      defaultCreditCardId: destination.startsWith("card:")
        ? destination.slice("card:".length)
        : undefined,
      expiresIn: expiry,
      name: trimmedName,
      ownerId: selectedOwnerId,
      scope: ApiTokenScope.FINANCE_INBOX_CREATE,
    });
  }

  function onExpiryChange(value: string) {
    if (isExpiryChoice(value)) {
      setExpiry(value);
    }
  }

  return {
    canSubmit,
    destination: destinationOptions.some(
      (option) => option.value === destination,
    )
      ? destination
      : NO_DESTINATION,
    destinationOptions,
    expiry,
    expiryOptions: EXPIRY_OPTIONS,
    formErrorKey,
    isSaving: create.isFetching,
    name,
    nameErrorKey:
      submitted && !nameValid
        ? ("configurations.integrations.errors.name" as const)
        : undefined,
    onClose: closeModal,
    onDestinationChange: setDestination,
    onExpiryChange,
    onNameChange: setName,
    onOwnerChange: setOwnerId,
    onSubmit,
    ownerChoices: choices,
    ownerErrorKey:
      submitted && !selectedOwnerId
        ? ("configurations.integrations.errors.owner" as const)
        : undefined,
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
    selectedOwnerId,
  };
}
