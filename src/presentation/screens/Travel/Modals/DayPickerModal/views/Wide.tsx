import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ListItem,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { DayPickerVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.dayPicker;

// Spec 150 FR 14 ("Celular · Agendar / mover para outro dia"): a popover-sized dialog on the web, a bottom sheet on
// the phone; the current day is checked and "See all N days" opens the rest.
function Wide({ vm }: AdaptiveViewProps<DayPickerVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading || !vm.selected}
          fullWidth
          label={t(
            vm.isMove
              ? "travel.dayPicker.confirm"
              : "travel.dayPicker.confirmSchedule",
          )}
          loading={vm.isSaving}
          onPress={vm.onConfirm}
          size="lg"
          testID={ids.confirm}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={ids.sheet}
      title={t(
        vm.isMove
          ? "travel.dayPicker.moveTitle"
          : "travel.dayPicker.scheduleTitle",
        { name: vm.name },
      )}
      visible
    >
      {vm.isLoading ? (
        <Skeleton.Card />
      ) : (
        <View style={styles.column}>
          {vm.days.map((day, index) => (
            <ListItem
              divider={index < vm.days.length - 1}
              inset
              key={day.date}
              onPress={() => vm.onPick(day.date)}
              selected={vm.selected === day.date}
              testID={ids.day(day.number)}
              title={t(
                day.city ? "travel.dayPicker.dayCity" : "travel.dayPicker.day",
                { city: day.city, date: day.heading, number: day.number },
              )}
            />
          ))}
          {vm.showAllVisible ? (
            <Button.Ghost
              inline
              label={t("travel.dayPicker.all", { count: vm.count })}
              onPress={vm.onShowAll}
            />
          ) : null}
          {vm.failed ? (
            <Text.Caption
              tone="expense"
              value={t("travel.itineraryForm.errors.generic")}
            />
          ) : null}
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;
