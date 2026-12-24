import { ColorSwatchGroup } from "@components";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RoutineColorPickerProps {
  /** Spec 184: a color that is not in the palette (the template's own) shown first, so it can be kept selected */
  extraOption?: { label: string; value: string };
  onChange: (color: string) => void;
  /** Spec 184: the 36 px ring swatches of the template review */
  ring?: boolean;
  value: string;
}

// Spec 173 FR 1: the palette the category, stock and trip forms use; the swatch ids carry the hex.
function RoutineColorPicker({
  extraOption,
  onChange,
  ring,
  value,
}: RoutineColorPickerProps) {
  const { t } = useTranslation();
  const palette = CATEGORY_COLORS.map((item) => ({
    label: t(item.labelKey),
    value: item.value,
  }));
  const inPalette =
    !extraOption ||
    palette.some(
      (item) => item.value.toLowerCase() === extraOption.value.toLowerCase(),
    );

  return (
    <ColorSwatchGroup
      label={t("routines.form.color")}
      onChange={onChange}
      options={inPalette ? palette : [extraOption, ...palette]}
      testID={routineTestIds.form.swatches}
      value={value}
      variant={ring ? "ring" : "default"}
    />
  );
}

export default RoutineColorPicker;
