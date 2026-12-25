import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  MaintenanceSection,
  ReadOnlyNotice,
  Screen,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import TodayToast from "@screens/Routine/components/TodayToast";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import MaintenanceGate from "../components/MaintenanceGate";
import NewMaintenanceSheet from "../components/NewMaintenanceSheet";
import OwnerRoomFilters from "../components/OwnerRoomFilters";
import WideRow from "../components/WideRow";
import { MaintenanceVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.maintenance;
const SCREEN_MAX_WIDTH = 1120;

// "Web · Manutenção": the title with its subtitle and the "Rooms" and "New maintenance" buttons, the owner and room chips,
// then the sections Overdue, Next 30 days and Later, each a white card of rows (name, last time, next time, actions).
function Wide({ vm }: AdaptiveViewProps<MaintenanceVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Screen
      maxWidth={SCREEN_MAX_WIDTH}
      overlay={
        <TodayToast
          onHide={vm.mutations.dismissToast}
          toast={vm.mutations.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader
          actions={
            <View style={styles.actions}>
              <Button.Outline
                label={t("routines.maintenance.rooms")}
                onPress={vm.onRooms}
                size="detail"
                strong
                testID={ids.rooms}
              />
              <Button.Primary
                label={t("routines.maintenance.newMaintenance")}
                onPress={vm.onNew}
                size="detail"
                strong
                testID={ids.new}
              />
            </View>
          }
          section="maintenance"
          subtitle={t("routines.maintenance.subtitle")}
        />
        <MaintenanceGate vm={vm}>
          <OwnerRoomFilters compact={false} vm={vm} />
          {vm.anyReadOnly ? (
            <ReadOnlyNotice
              message={t("routines.maintenance.readOnly")}
              testID={ids.readOnly}
            />
          ) : null}
          <View style={styles.sections} testID={ids.list}>
            {vm.sections.map((section) => (
              <MaintenanceSection
                count={section.count}
                danger={section.danger}
                key={section.key}
                testID={ids.section(section.key)}
                title={section.title}
              >
                {section.rows.map((row) => (
                  <WideRow key={row.key} row={row} vm={vm} />
                ))}
              </MaintenanceSection>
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

export default Wide;
