import { View } from "react-native";

import { Button, EmptyState } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import useStyles from "../styles";

export interface EmptyMaintenanceProps {
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// Spec 185 FR 20 (decisions 4 and 5): "No maintenance yet" with two actions: "New maintenance" (the kit action, id
// `routines.maintenance.empty-action`) and "Use the Home maintenance template".
function EmptyMaintenance({ vm }: EmptyMaintenanceProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <EmptyState
        actionLabel={t("routines.maintenance.empty.newTask")}
        icon="wrench-clock"
        message={t("routines.maintenance.empty.body")}
        onAction={vm.onNew}
        testID={ids.empty}
        title={t("routines.maintenance.empty.title")}
      />
      <Button.Secondary
        label={t("routines.maintenance.empty.template")}
        onPress={vm.onUseTemplate}
        testID={ids.emptyTemplate}
      />
    </View>
  );
}

export default EmptyMaintenance;
