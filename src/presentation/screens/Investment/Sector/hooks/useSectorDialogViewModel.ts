import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { InvestmentSectorSource } from "@domain/entities/investment/InvestmentEntities";
import { InvestmentReviewContext } from "@domain/entities/investment/ReviewEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { localToday } from "@screens/Investment/Reviews/models/reviewsModel";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";

export const SECTOR_MAX = 60;

// The asset fields the dialog needs; the review modal and the asset edit modal both have them.
export interface SectorDialogAsset {
  assetClass: InvestmentAssetClass;
  id: string;
  name: string;
  sector: null | string;
  sectorSource: InvestmentSectorSource | null;
  ticker: null | string;
}

export interface SectorDialogProps {
  asset: SectorDialogAsset;
  onClose: () => void;
  visible: boolean;
}

export type SectorDialogVM = ReturnType<typeof useSectorDialogViewModel>;

// Only the two B3 classes have an automatic sector (spec 170 FR 24).
const AUTO_CLASSES = [
  InvestmentAssetClass.BR_STOCK,
  InvestmentAssetClass.BR_REIT,
];

export default useSectorDialogViewModel;

// Spec 170 FR 25 and the "Setor de ITSA4" artboard: a text field, the sectors the owner already uses and "Back to the
// automatic sector" while the value is manual. Saving goes through the asset update (`sector` / `sectorAuto`).
function useSectorDialogViewModel(props: SectorDialogProps) {
  const { asset, onClose, visible } = props;
  const [typed, setTyped] = useState<string>();

  const context = useQuery<InvestmentReviewContext>({
    cacheKey: investmentKeys.reviewContext(asset.id),
    enabled: visible,
    fetch: async () =>
      useCases.getInvestmentReviewContextUseCase.execute({
        assetId: asset.id,
        today: localToday(),
      }),
  });
  const save = useMutation({
    cacheKey: [useCases.updateInvestmentAssetUseCase.uniqueName],
    fetch: useCases.updateInvestmentAssetUseCase.execute,
  });

  useEffect(() => {
    if (visible) {
      setTyped(undefined);
    }
  }, [visible, asset.sector]);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateInvestments();
      save.reset();
      onClose();
    }
  }, [save.status]);

  const text = typed ?? asset.sector ?? "";
  const trimmed = text.trim();
  const tooLong = trimmed.length > SECTOR_MAX;
  const unchanged = trimmed === (asset.sector ?? "");
  const canBackToAuto =
    asset.sectorSource === "MANUAL" && AUTO_CLASSES.includes(asset.assetClass);

  return {
    canBackToAuto,
    canSave: !tooLong && !unchanged && !save.isFetching,
    failure: getInvestmentErrorMessage(save.error),
    isSaving: save.isFetching,
    onBackToAuto: () => save.mutate({ id: asset.id, sectorAuto: true }),
    onChange: setTyped,
    onChip: (sector: string) => setTyped(sector),
    // An empty field clears the sector (null); a text is stored as the manual one.
    onSave: () => {
      if (tooLong || unchanged) {
        return;
      }

      save.mutate({ id: asset.id, sector: trimmed === "" ? null : trimmed });
    },
    sectors: context.data?.sector.ownerSectors ?? [],
    text,
    tooLong,
  };
}
