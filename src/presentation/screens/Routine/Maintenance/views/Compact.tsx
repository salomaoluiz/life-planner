import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  IconButton,
  ReadOnlyNotice,
  Screen,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import TodayToast from "@screens/Routine/components/TodayToast";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import CompactRow from "../components/CompactRow";
import MaintenanceGate from "../components/MaintenanceGate";
import NewMaintenanceSheet from "../components/NewMaintenanceSheet";
import OwnerRoomFilters from "../components/OwnerRoomFilters";
import { MaintenanceVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.maintenance;
const ADD_SIZE = 40;
const ADD_RADIUS = 10;

// "Celular · Manutenção": the title with the "Rooms" button, the room chips scrolling sideways, a label per section
// ("OVERDUE · 2") and one card per task.
function Compact({ vm }: AdaptiveViewProps<MaintenanceVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Screen
      overlay={
        <TodayToast
          compact
          onHide={vm.mutations.dismissToast}
          toast={vm.mutations.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screenCompact}>
        <SectionHeader
          actions={
            <View style={styles.actions}>
              <Button.Outline
                label={t("routines.maintenance.rooms")}
                onPress={vm.onRooms}
                size="markCompact"
                strong
                testID={ids.rooms}
              />
              <IconButton
                accessibilityLabel={t("routines.maintenance.newMaintenance")}
                cornerRadius={ADD_RADIUS}
                diameter={ADD_SIZE}
                name="plus"
                onPress={vm.onNew}
                testID={ids.new}
                variant="outlined"
              />
            </View>
          }
          section="maintenance"
        />
        <MaintenanceGate vm={vm}>
          <OwnerRoomFilters compact vm={vm} />
          {vm.anyReadOnly ? (
            <ReadOnlyNotice
              message={t("routines.maintenance.readOnly")}
              testID={ids.readOnly}
            />
          ) : null}
          <View style={styles.sectionsCompact} testID={ids.list}>
            {vm.sections.map((section) => (
              <View
                key={section.key}
                style={styles.sectionsCompact}
                testID={ids.section(section.key)}
              >
                <Text.Caption
                  accessibilityRole="header"
                  size={13}
                  testID={ids.count(section.key)}
                  tone={section.danger ? "expense" : undefined}
                  value={section.label}
                  weight="800"
                />
                {section.rows.map((row) => (
                  <CompactRow key={row.key} row={row} vm={vm} />
                ))}
              </View>
            ))}
          </View>
          {vm.isEmptyFiltered ? (
            <Text.Body
              tone="secondary"
              value={t("routines.maintenance.noneInRoom")}
            />
          ) : null}
        </MaintenanceGate>
      </View>
      <NewMaintenanceSheet vm={vm} />
    </Screen>
  );
}

export default Compact;
