import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import {
  InvestmentAssetClass,
  InvestmentAssetStatus,
} from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import {
  MatrixClassLink,
  MatrixGroup,
  MatrixKind,
} from "@domain/entities/investment/MatrixEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { MATRIX_CLASSES } from "@screens/Investment/Matrix/models/matrixModel";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export const GROUP_NAME_MAX = 80;
export const QUESTION_MAX = 300;
export const QUESTIONS_MAX = 40;
export const ALL_VALUE = "ALL";

export interface DraftQuestion {
  hint: string;
  id?: string;
  key: string;
  text: string;
}
export type MatrixGroupModalVM = ReturnType<
  typeof useMatrixGroupModalViewModel
>;

export default useMatrixGroupModalViewModel;

let counter = 0;
function newKey() {
  counter += 1;

  return `new-${counter}`;
}

// Spec 142 FR 1-6 and "Modal Editar grupo": group data on the left (name, classes, kind, weight, defaults), the ordered
// questions on the right. Edits apply to the next reviews only. A duplicate starts from another group, as a new one.
function useMatrixGroupModalViewModel() {
  const { t } = useTranslation();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    duplicateOf?: string;
    groupId?: string;
    ownerId: string;
  }>();
  const isEdit = !!params.groupId;
  const sourceId = params.groupId ?? params.duplicateOf;

  const groups = useQuery<MatrixGroup[]>({
    cacheKey: investmentKeys.matrixGroups(params.ownerId, true),
    fetch: async () =>
      useCases.getInvestmentMatrixGroupsUseCase.execute({
        includeArchived: true,
        ownerId: params.ownerId,
      }),
  });
  const assets = useQuery<InvestmentAsset[]>({
    cacheKey: [
      ...investmentKeys.assets(InvestmentAssetStatus.ACTIVE),
      "matrix",
    ],
    fetch: async () =>
      useCases.getInvestmentAssetsUseCase.execute({
        status: InvestmentAssetStatus.ACTIVE,
      }),
  });
  const create = useMutation({
    cacheKey: [useCases.createInvestmentMatrixGroupUseCase.uniqueName],
    fetch: useCases.createInvestmentMatrixGroupUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateInvestmentMatrixGroupUseCase.uniqueName],
    fetch: useCases.updateInvestmentMatrixGroupUseCase.execute,
  });

  const source = groups.data?.find((group) => group.id === sourceId);
  const [loaded, setLoaded] = useState(!sourceId);
  const [name, setName] = useState("");
  const [classes, setClasses] = useState<InvestmentAssetClass[]>([]);
  const [kind, setKind] = useState<MatrixKind>("WEIGHTED");
  const [weight, setWeight] = useState(1);
  const [markDefault, setMarkDefault] = useState(false);
  const [applyExisting, setApplyExisting] = useState(false);
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    { hint: "", key: newKey(), text: "" },
  ]);

  useEffect(() => {
    if (loaded || !source) {
      return;
    }
    setName(
      isEdit
        ? source.name
        : `${source.name} ${t("investment.matrix.copySuffix")}`,
    );
    setClasses(source.classes.map((item) => item.assetClass));
    setKind(source.kind);
    setWeight(source.weight ?? 1);
    setMarkDefault(source.classes.some((item) => item.isDefault));
    setQuestions(
      source.questions.map((question) => ({
        hint: question.hint ?? "",
        id: isEdit ? question.id : undefined,
        key: question.id,
        text: question.text,
      })),
    );
    setLoaded(true);
  }, [source, loaded]);

  const existingCount = useMemo(
    () =>
      (assets.data ?? []).filter(
        (asset) =>
          asset.ownerId === params.ownerId &&
          classes.includes(asset.assetClass),
      ).length,
    [assets.data, classes, params.ownerId],
  );
  const removedClasses = isEdit
    ? (source?.classes ?? []).filter(
        (item) => !classes.includes(item.assetClass),
      )
    : [];
  // The assets of the removed classes that can hold the group: never more than the assets linked to it.
  const removesFromAssets =
    removedClasses.length > 0
      ? Math.min(
          source?.assetCount ?? 0,
          (assets.data ?? []).filter(
            (asset) =>
              asset.ownerId === params.ownerId &&
              removedClasses.some(
                (item) => item.assetClass === asset.assetClass,
              ),
          ).length,
        )
      : 0;
  const filled = questions.filter((question) => question.text.trim() !== "");
  const nameInvalid = name.trim() === "" || name.length > GROUP_NAME_MAX;
  const canSave =
    loaded &&
    !nameInvalid &&
    classes.length > 0 &&
    filled.length > 0 &&
    filled.length <= QUESTIONS_MAX &&
    (kind === "ELIMINATORY" || (weight >= 1 && weight <= 10)) &&
    !create.isFetching &&
    !update.isFetching;
  const failure = getInvestmentErrorMessage(create.error ?? update.error);

  useEffect(() => {
    if (create.status === "success" || update.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [create.status, update.status]);

  function buildClasses(): MatrixClassLink[] {
    return classes.map((assetClass) => ({
      assetClass,
      isDefault: markDefault,
    }));
  }
  function patchQuestion(key: string, patch: Partial<DraftQuestion>) {
    setQuestions((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  }

  return {
    allSelected: classes.length === MATRIX_CLASSES.length,
    applyExisting,
    canSave,
    classes,
    existingCount,
    failure,
    isEdit,
    isLoading: !loaded,
    isSaving: create.isFetching || update.isFetching,
    kind,
    markDefault,
    name,
    nameInvalid: name !== "" && name.length > GROUP_NAME_MAX,
    onAddQuestion: () => {
      if (questions.length < QUESTIONS_MAX) {
        setQuestions((current) => [
          ...current,
          { hint: "", key: newKey(), text: "" },
        ]);
      }
    },
    onApplyExistingChange: () => setApplyExisting((current) => !current),
    onClassToggle: (value: string) => {
      if (value === ALL_VALUE) {
        setClasses(
          classes.length === MATRIX_CLASSES.length ? [] : [...MATRIX_CLASSES],
        );

        return;
      }
      setClasses((current) =>
        current.includes(value as InvestmentAssetClass)
          ? current.filter((item) => item !== value)
          : [...current, value as InvestmentAssetClass],
      );
    },
    onClose: closeModal,
    onDefaultChange: () => setMarkDefault((current) => !current),
    onKindChange: (value: string) => setKind(value as MatrixKind),
    onMoveQuestion: (key: string, direction: -1 | 1) =>
      setQuestions((current) => {
        const index = current.findIndex((item) => item.key === key);
        const target = index + direction;

        if (index < 0 || target < 0 || target >= current.length) {
          return current;
        }
        const next = [...current];

        [next[index], next[target]] = [
          next[target] as DraftQuestion,
          next[index] as DraftQuestion,
        ];

        return next;
      }),
    onNameChange: setName,
    onQuestionChange: (key: string, text: string) =>
      patchQuestion(key, { text }),
    onRemoveQuestion: (key: string) =>
      setQuestions((current) =>
        current.length > 1
          ? current.filter((item) => item.key !== key)
          : current,
      ),
    onSave: () => {
      if (!canSave) {
        return;
      }
      const body = {
        classes: buildClasses(),
        kind,
        name: name.trim(),
        questions: filled.map((question) => ({
          hint: question.hint.trim() === "" ? null : question.hint.trim(),
          ...(question.id ? { id: question.id } : {}),
          text: question.text.trim(),
        })),
        weight: kind === "ELIMINATORY" ? null : weight,
      };

      if (isEdit && params.groupId) {
        update.mutate({
          ...body,
          applyDefaultToExisting: applyExisting && markDefault,
          id: params.groupId,
        });
      } else {
        create.mutate({
          ...body,
          applyDefaultToExisting: applyExisting && markDefault,
          ownerId: params.ownerId,
        });
      }
    },
    onWeightChange: setWeight,
    questions,
    removesFromAssets,
    weight,
  };
}
