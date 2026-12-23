import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { IconTileButton, SearchField, Text } from "@components";
import { iconLabelFor } from "@presentation/constants/categoryIcons";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useIconSearch from "@screens/Financial/Categories/modals/NewCategoryModal/hooks/useIconSearch";
import routineTestIds from "@screens/Routine/testIds";

export interface RoutineIconPickerProps {
  onSelect: (name: string) => void;
  selected: string;
}

// Eight columns of tiles, three rows, as the artboard: the first icons of the catalog (or of the search).
const VISIBLE = 24;
const GAP = 8;

// Spec 173 FR 26: search over the icon catalog of spec 058, with the grid inline (no extra sheet).
function RoutineIconPicker({ onSelect, selected }: RoutineIconPickerProps) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const [query, setQuery] = useState("");
  const search = useIconSearch(query, true);
  const styles = StyleSheet.create({
    grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
    root: { gap: GAP },
    tile: { width: `${100 / 8 - 1.5}%` },
  });
  const icons = search.icons.slice(0, VISIBLE);

  return (
    <View style={styles.root}>
      <Text.Caption tone="secondary" value={t("routines.form.icon")} />
      <SearchField
        clearLabel={t("common.actions.clear")}
        onChangeText={setQuery}
        placeholder={t("routines.form.iconSearch")}
        testID={routineTestIds.form.iconSearch}
        value={query}
      />
      <View style={styles.grid}>
        {icons.map((icon) => (
          <View key={icon.name} style={styles.tile}>
            <IconTileButton
              icon={icon.name}
              label={iconLabelFor(icon, localeTag)}
              onPress={() => onSelect(icon.name)}
              selected={icon.name === selected}
              testID={routineTestIds.form.icon(icon.name)}
              variant="plain"
            />
          </View>
        ))}
      </View>
      {search.status === "empty" ? (
        <Text.Caption tone="secondary" value={t("routines.form.iconEmpty")} />
      ) : null}
      <Text.Caption tone="secondary" value={t("routines.form.iconCatalog")} />
    </View>
  );
}

export default RoutineIconPicker;
