import { useState } from "react";
import { View } from "react-native";

import {
  BottomSheet,
  Button,
  PickOption,
  SearchField,
  Text,
} from "@components";
import { routineQuantityLabel } from "@domain/services/routine/routineQuantityLabel";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { StockPickItem } from "../models/stockTaskForm";

export interface StockItemPickerProps {
  // The owner's lean stock list without the linked items.
  items: StockPickItem[];
  onClose: () => void;
  onPick: (item: StockPickItem) => void;
}

const ids = routineTestIds.taskForm.stock;

// Spec 186 FR 3 (decision 12): the owner's stock items in a small sheet, with a search box (done here, on the list already read).
function StockItemPicker(props: StockItemPickerProps) {
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [query, setQuery] = useState("");
  const needle = query.trim().toLocaleLowerCase(languageTag);
  const shown = props.items.filter((item) =>
    item.description.toLocaleLowerCase(languageTag).includes(needle),
  );

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Outline
          fullWidth
          label={t("common.actions.cancel")}
          onPress={props.onClose}
          size="dialog"
          strong
        />
      }
      frame="stockPick"
      onClose={props.onClose}
      size="form"
      testID={ids.picker}
      title={t("routines.stock.picker.title")}
      visible
    >
      <View style={{ gap: 10 }}>
        <SearchField
          clearLabel={t("common.actions.clear")}
          onChangeText={setQuery}
          placeholder={t("routines.stock.picker.search")}
          testID={ids.pickerSearch}
          value={query}
        />
        {shown.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("routines.stock.picker.empty")}
          />
        ) : (
          shown.map((item) => (
            <PickOption
              key={item.id}
              label={item.description}
              meta={routineQuantityLabel(item.quantity, item.unit, languageTag)}
              onPress={() => props.onPick(item)}
              selected={false}
              testID={ids.pickerItem(item.id)}
            />
          ))
        )}
      </View>
    </BottomSheet>
  );
}

export default StockItemPicker;
