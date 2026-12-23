import { ColorSwatchGroup } from "@components";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RoutineColorPickerProps {
  onChange: (color: string) => void;
  value: string;
}

// Spec 173 FR 1: the palette the category, stock and trip forms use; the swatch ids carry the hex.
function RoutineColorPicker({ onChange, value }: RoutineColorPickerProps) {
  const { t } = useTranslation();

  return (
    <ColorSwatchGroup
      label={t("routines.form.color")}
      onChange={onChange}
      options={CATEGORY_COLORS.map((item) => ({
        label: t(item.labelKey),
        value: item.value,
      }))}
      testID={routineTestIds.form.swatches}
      value={value}
    />
  );
}

export default RoutineColorPicker;
