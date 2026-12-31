import { View } from "react-native";

import { BottomSheet, Button, SelectField, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import useStyles from "../styles";

export interface NewMaintenanceSheetProps {
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// Spec 185 decision 4 (frame `maintenanceNew`): "New maintenance" asks for the routine of the new task (the writable active
// routines of the chosen owner), then opens the task form with the maintenance switch on. With no routine it says so and
// offers the Home maintenance template.
function NewMaintenanceSheet({ vm }: NewMaintenanceSheetProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const sheet = vm.newSheet;
  const empty = sheet.options.length === 0;

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        empty ? undefined : (
          <Button.Primary
            label={t("routines.maintenance.newPickContinue")}
            onPress={sheet.onContinue}
            size="footer"
            strong
            testID={ids.newContinue}
          />
        )
      }
      frame="maintenanceNew"
      onClose={sheet.onClose}
      size="dialog"
      testID={ids.newSheet}
      title={t("routines.maintenance.newPickTitle")}
      visible={sheet.open}
    >
      <View style={styles.sheetBody}>
        {empty ? (
          <>
            <Text.Body
              testID={ids.newEmpty}
              tone="secondary"
              value={t("routines.maintenance.newPickEmpty")}
            />
            <Button.Primary
              label={t("routines.maintenance.empty.template")}
              onPress={sheet.onUseTemplate}
              size="footer"
              strong
              testID={ids.newTemplate}
            />
          </>
        ) : (
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("routines.maintenance.newPickRoutine")}
            onChange={sheet.onChange}
            options={sheet.options}
            placeholder={t("routines.maintenance.newPickPlaceholder")}
            sheetTitle={t("routines.maintenance.newPickRoutine")}
            testID={ids.newRoutine}
            value={sheet.value}
          />
        )}
        <Button.Ghost
          label={t("routines.maintenance.newPickCreate")}
          onPress={sheet.onCreateRoutine}
          testID={ids.newCreate}
        />
      </View>
    </BottomSheet>
  );
}

export default NewMaintenanceSheet;
