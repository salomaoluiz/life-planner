import { ChipGroup } from "@components";
import { useTranslation } from "@presentation/i18n";
import UpcomingUIModel from "@screens/Financial/Inbox/models/UpcomingUIModel";

import upcomingModalTestIds from "../testIds";

interface Props {
  filter: string;
  model: UpcomingUIModel;
  onChange: (value: string) => void;
}

// Spec 172 FR 11: the origin type chips (All, Financing, Goals, Reinvestment) and, when opened from an origin line,
// a fifth one with the origin name. A single choice.
function UpcomingFilterChips({ filter, model, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <ChipGroup
      layout="wrap"
      mode="single"
      onChange={onChange}
      options={model.chips.map((chip) => ({
        label: chip.text ?? (chip.textKey ? t(chip.textKey) : ""),
        testID: upcomingModalTestIds.filter(chip.testID),
        value: chip.value,
      }))}
      testID={upcomingModalTestIds.filters}
      value={filter}
    />
  );
}

export default UpcomingFilterChips;
