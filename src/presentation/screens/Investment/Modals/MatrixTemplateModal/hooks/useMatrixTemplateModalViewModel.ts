import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { MatrixTemplateGroup } from "@domain/entities/investment/MatrixEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useLocaleTag } from "@presentation/i18n";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type MatrixTemplateModalVM = ReturnType<
  typeof useMatrixTemplateModalViewModel
>;

export default useMatrixTemplateModalViewModel;

// Spec 142 FR 23-24: the suggested groups in the language of the app, all chosen at first; importing creates them as
// the owner's own data and (on by default here) links the defaults to the existing assets.
function useMatrixTemplateModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ ownerId: string }>();
  const locale = useLocaleTag().startsWith("pt") ? "pt-BR" : "en-US";
  const [chosen, setChosen] = useState<string[]>();
  const [applyExisting, setApplyExisting] = useState(true);

  const template = useQuery<MatrixTemplateGroup[]>({
    cacheKey: investmentKeys.matrixTemplate(locale),
    fetch: async () =>
      useCases.getInvestmentMatrixTemplateUseCase.execute(locale),
  });
  const save = useMutation({
    cacheKey: [useCases.importInvestmentMatrixTemplateUseCase.uniqueName],
    fetch: useCases.importInvestmentMatrixTemplateUseCase.execute,
  });

  useEffect(() => {
    if (save.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [save.status]);

  const groups = template.data ?? [];
  const keys = chosen ?? groups.map((group) => group.key);
  const picked = groups.filter((group) => keys.includes(group.key));

  return {
    applyExisting,
    canSave: picked.length > 0 && !save.isFetching,
    failure: getInvestmentErrorMessage(save.error),
    groups,
    isLoading: !template.data && template.status !== "error",
    isSaving: save.isFetching,
    keys,
    onApplyExistingChange: () => setApplyExisting((current) => !current),
    onClose: closeModal,
    onSave: () =>
      save.mutate({
        applyDefaultsToExisting: applyExisting,
        keys,
        locale,
        ownerId: params.ownerId,
      }),
    onToggle: (key: string) =>
      setChosen(
        keys.includes(key)
          ? keys.filter((item) => item !== key)
          : [...keys, key],
      ),
    questionCount: picked.reduce(
      (sum, group) => sum + group.questions.length,
      0,
    ),
    selectedCount: picked.length,
  };
}
