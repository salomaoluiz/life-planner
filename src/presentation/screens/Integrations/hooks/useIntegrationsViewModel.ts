import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { apiTokenKeys } from "@application/queryKeys/apiTokenKeys";
import { useCases } from "@application/useCases";
import ApiTokenEntity from "@domain/entities/apiToken/ApiTokenEntity";
import {
  refetchStaleFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateApiTokens from "@screens/Config/hooks/invalidateApiTokens";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import integrationsErrorKey from "../models/integrationsErrorKey";
import TokenUIModel from "../models/TokenUIModel";

export interface IntegrationsToast {
  durationMs: number;
  messageKey: TranslationKeys;
}

export type IntegrationsVM = ReturnType<typeof useIntegrationsViewModel>;

async function fetchApiTokens() {
  return useCases.getApiTokensUseCase.execute();
}

export { fetchApiTokens };
export default useIntegrationsViewModel;

// Spec 165 F5 / section 8: Ver Configurações › Integrações. Lists the caller's tokens, creates a new one through
// the create modal and revokes with a confirmation; a write invalidates the list and the Config count chip.
function useIntegrationsViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const [revokeTargetId, setRevokeTargetId] = useState<string>();
  const [toast, setToast] = useState<IntegrationsToast>();

  const tokens = useQuery<ApiTokenEntity[]>({
    cacheKey: apiTokenKeys.list(),
    fetch: fetchApiTokens,
  });
  const owners = useOwners();
  const revoke = useMutation<{ id: string }, void>({
    cacheKey: [useCases.revokeApiTokenUseCase.uniqueName],
    fetch: useCases.revokeApiTokenUseCase.execute,
  });

  useEffect(() => {
    if (isFocused) {
      void refetchStaleFetcherData([
        [useCases.getOwnersUseCase.uniqueName],
        apiTokenKeys.all(),
      ]);
    }
  }, [isFocused]);

  useEffect(() => {
    if (revoke.status === "success") {
      void invalidateApiTokens();
      setRevokeTargetId(undefined);
      setToast({
        durationMs: 3000,
        messageKey: "configurations.integrations.revoked",
      });
    }
  }, [revoke.status]);

  useEffect(() => {
    if (revoke.error) {
      setRevokeTargetId(undefined);
      setToast({
        durationMs: 3000,
        messageKey: integrationsErrorKey(revoke.error),
      });
    }
  }, [revoke.error]);

  const models = useMemo(
    () =>
      (tokens.data ?? []).map(
        (token) =>
          new TokenUIModel(token, {
            languageTag,
            owners: owners.data ?? [],
          }),
      ),
    [tokens.data, owners.data, languageTag],
  );
  const isError = !!tokens.error && !tokens.data;
  const isLoading = !tokens.data && !tokens.error;

  async function onRefresh() {
    await tokens.refetch();
  }

  async function onRetry() {
    await tokens.refetch();
  }

  function onBackPress() {
    router.push("/settings" as never);
  }

  function onCreatePress() {
    openModal("api_token_create");
  }

  function onRevokePress(id: string) {
    setRevokeTargetId(id);
  }

  function onRevokeCancel() {
    if (revoke.isFetching) {
      return;
    }
    setRevokeTargetId(undefined);
  }

  function onRevokeConfirm() {
    if (!revokeTargetId || revoke.isFetching) {
      return;
    }
    revoke.mutate({ id: revokeTargetId });
  }

  return {
    isEmpty: !!tokens.data && tokens.data.length === 0,
    isError,
    isLoading,
    isRefreshing: tokens.isFetching && !!tokens.data,
    isRevoking: revoke.isFetching,
    onBackPress,
    onCreatePress,
    onRefresh,
    onRetry,
    onRevokeCancel,
    onRevokeConfirm,
    onRevokePress,
    onToastHide: () => setToast(undefined),
    revokeTargetId,
    toast,
    tokens: models,
  };
}
