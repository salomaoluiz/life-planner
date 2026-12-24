import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  IconButton,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";

import { TaskTurnsVM } from "../hooks";

const ids = routineTestIds.turns;

function Wide({ vm }: AdaptiveViewProps<TaskTurnsVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();

  function body() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    if (vm.isEmpty) {
      return <Text.Body tone="secondary" value={t("routines.turns.empty")} />;
    }

    return (
      <View style={{ gap: spacing.xs }}>
        {vm.rows.map((row) => (
          <Card key={row.date} padding="sm" testID={ids.row(row.date)}>
            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                gap: spacing.sm,
              }}
            >
              <View style={{ flex: 1, gap: spacing.xxs }}>
                <Text.BodyStrong value={row.label} />
                <Text.Caption tone="secondary" value={row.owner} />
              </View>
              {row.badge ? (
                <Badge
                  label={row.badge}
                  testID={ids.rowBadge(row.date)}
                  tone={
                    row.badge === t("routines.swap.row.sent")
                      ? "warning"
                      : "accent"
                  }
                  variant="soft"
                />
              ) : null}
              {row.items.length > 0 ? (
                <RoutineMenu
                  anchor={
                    <IconButton
                      accessibilityLabel={row.label}
                      name="dots-horizontal"
                      onPress={() => vm.onMenu(row.date)}
                      testID={ids.rowMenu(row.date)}
                    />
                  }
                  closeLabel={t("common.actions.close")}
                  items={row.items.map((item) => ({
                    key: item,
                    label: t(`routines.swap.menu.${item}`),
                    onPress: () => {
                      void vm.onAction(item, row.date, row.requestId);
                    },
                    testID: itemId(item, row.date),
                  }))}
                  onClose={() => vm.onMenu("")}
                  title={row.label}
                  visible={vm.menuFor === row.date}
                />
              ) : null}
            </View>
          </Card>
        ))}
      </View>
    );
  }

  function itemId(item: string, date: string) {
    return `${ids.row(date)}.menu.${item}`;
  }

  return (
    <BottomSheet
      closeLabel={t("routines.turns.close")}
      footer={
        <Button.Secondary
          fullWidth
          label={t("routines.turns.close")}
          onPress={vm.onCancel}
          size="lg"
        />
      }
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      subtitle={vm.subtitle}
      testID={ids.screen}
      title={vm.title}
      visible
    >
      {body()}
    </BottomSheet>
  );
}

export default Wide;
