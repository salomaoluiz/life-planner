import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Card,
  ColorDot,
  EmptyState,
  ErrorState,
  Fab,
  IconButton,
  ProgressBar,
  Screen,
  SegmentedControl,
  Text,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { CHECKLIST_GROUP_META } from "@presentation/constants/checklistColors";
import { useTranslation } from "@presentation/i18n";
import ChecklistRow from "@screens/Travel/components/ChecklistRow";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import { startIndexes } from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { ChecklistVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.checklist;

// Spec 155 FR 18 ("Web · Tela do checklist", "Celular · Checklist"): four tiles (one card with a bar on the phone),
// the tabs and the items grouped in the fixed group order; group cards in two columns on wide screens.
function Wide({ vm }: AdaptiveViewProps<ChecklistVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const late = vm.tiles.late;

  function renderTiles() {
    if (compact) {
      return (
        <Card>
          <View style={styles.groupHead}>
            <Text.Heading
              value={t("travel.checklist.counts", {
                done: vm.tiles.done,
                total: vm.tiles.total,
              })}
            />
            {late > 0 ? (
              <Text.Caption
                tone="expense"
                value={t("travel.checklist.late", { count: late })}
              />
            ) : null}
          </View>
          <ProgressBar
            accessibilityLabel={t("travel.checklist.counts", {
              done: vm.tiles.done,
              total: vm.tiles.total,
            })}
            progress={vm.tiles.total === 0 ? 0 : vm.tiles.done / vm.tiles.total}
          />
        </Card>
      );
    }

    const tiles = [
      {
        key: "done" as const,
        tone: "primary" as const,
        value: t("travel.checklist.groupCount", {
          done: vm.tiles.done,
          total: vm.tiles.total,
        }),
      },
      {
        key: "late" as const,
        tone: late > 0 ? ("expense" as const) : ("primary" as const),
        value: String(late),
      },
      {
        key: "dueSoon" as const,
        tone: "warning" as const,
        value: String(vm.tiles.dueSoon),
      },
      {
        key: "noDeadline" as const,
        tone: "primary" as const,
        value: String(vm.tiles.noDeadline),
      },
    ];

    return (
      <View style={styles.tiles}>
        {tiles.map((tile) => (
          <View key={tile.key} style={styles.tile}>
            <Card>
              <Text.Caption
                tone="secondary"
                value={t(`travel.checklist.tile.${tile.key}` as const)}
              />
              <Text.Display tone={tile.tone} value={tile.value} />
            </Card>
          </View>
        ))}
      </View>
    );
  }

  function renderGroups() {
    if (vm.groups.length === 0) {
      return (
        <EmptyState
          icon="check-circle-outline"
          message=""
          title={t(
            vm.tab === "done"
              ? "travel.checklist.empty.done"
              : "travel.checklist.empty.pending",
          )}
        />
      );
    }

    const starts = startIndexes(vm.groups.map((group) => group.items.length));

    return (
      <View style={styles.grid}>
        {vm.groups.map((group, groupIndex) => (
          <View key={group.group} style={styles.item}>
            <Card testID={ids.group(group.group)}>
              <View style={styles.groupHead}>
                <ColorDot
                  color={CHECKLIST_GROUP_META[group.group].color}
                  size={16}
                />
                <View style={styles.groupTitle}>
                  <Text.Heading
                    value={t(`travel.checklist.group.${group.group}` as const)}
                  />
                </View>
                <Text.Caption
                  tone="secondary"
                  value={t("travel.checklist.groupCount", {
                    done: group.done,
                    total: group.total,
                  })}
                />
              </View>
              {group.items.map((item, itemIndex) => {
                const position = starts[groupIndex] + itemIndex;

                return (
                  <ChecklistRow
                    canWrite={vm.canWrite}
                    item={item}
                    key={item.id}
                    languageTag={vm.languageTag}
                    lookups={vm.lookups}
                    onPress={() => vm.onEdit(item)}
                    onToggle={() => void vm.onToggle(item)}
                    testID={ids.item(position)}
                    today={vm.today}
                    toggleTestID={ids.itemToggle(position)}
                    userId={vm.userId}
                  />
                );
              })}
            </Card>
          </View>
        ))}
      </View>
    );
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.checklist.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <EmptyState
          actionLabel={
            vm.canWrite ? t("travel.checklist.empty.start") : undefined
          }
          icon="format-list-checks"
          message={t("travel.checklist.empty.body")}
          onAction={vm.canWrite ? vm.onApply : undefined}
          testID={ids.empty}
          title={t("travel.checklist.empty.title")}
        />
      );
    }

    return (
      <>
        {renderTiles()}
        <SegmentedControl
          accessibilityLabel={t("travel.checklist.title")}
          onChange={vm.onTab}
          options={vm.tabs.map((tab) => ({
            label: t(`travel.checklist.tab.${tab.value}` as const, {
              count: tab.count,
            }),
            value: tab.value,
          }))}
          testID={ids.tab}
          value={vm.tab}
        />
        {renderGroups()}
      </>
    );
  }

  function renderActions() {
    if (!vm.canWrite) {
      return undefined;
    }
    if (compact) {
      return (
        <ActionMenu
          anchor={
            <IconButton
              accessibilityLabel={t("travel.checklist.apply")}
              name="dots-vertical"
              onPress={() => vm.onMenu(true)}
            />
          }
          closeLabel={t("common.actions.close")}
          items={[
            {
              key: "save",
              label: t("travel.checklist.saveAsTemplate"),
              onPress: vm.onSaveAsTemplate,
              testID: ids.saveAsTemplate,
            },
            {
              key: "apply",
              label: t("travel.checklist.apply"),
              onPress: vm.onApply,
              testID: ids.apply,
            },
          ]}
          onClose={() => vm.onMenu(false)}
          title={t("travel.checklist.title")}
          visible={vm.menu}
        />
      );
    }

    return (
      <View style={styles.actions}>
        <Button.Secondary
          label={t("travel.checklist.saveAsTemplate")}
          onPress={vm.onSaveAsTemplate}
          testID={ids.saveAsTemplate}
        />
        <Button.Secondary
          label={t("travel.checklist.apply")}
          onPress={vm.onApply}
          testID={ids.apply}
        />
        <Button.Primary
          label={`+ ${t("travel.checklist.add")}`}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      </View>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={renderActions()}
            section="trips"
            subtitle={[
              vm.trip?.name,
              vm.departure
                ? t(vm.departure.key, vm.departure.params)
                : undefined,
            ]
              .filter(Boolean)
              .join(" · ")}
            title={t("travel.checklist.title")}
          />
          <Button.Ghost
            inline
            label={t("travel.places.back")}
            onPress={vm.onBack}
          />
          {renderBody()}
        </View>
      </Screen>
      {vm.canWrite && compact && !vm.isEmpty ? (
        <Fab
          label={t("travel.checklist.add")}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      ) : null}
      {vm.failed ? (
        <Toast
          icon="alert-circle-outline"
          message={t("travel.checklist.error")}
          onHide={vm.onDismissFailure}
          visible
        />
      ) : null}
    </>
  );
}

export default Wide;
