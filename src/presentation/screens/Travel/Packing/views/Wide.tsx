import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  ChipGroup,
  ColorDot,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Fab,
  IconButton,
  ProgressBar,
  Screen,
  SegmentedControl,
  Text,
  TextField,
  Toast,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { packingCategoryMeta } from "@presentation/constants/packingColors";
import { useTranslation } from "@presentation/i18n";
import PackingRow from "@screens/Travel/components/PackingRow";
import WeatherHint from "@screens/Travel/components/WeatherHint";
import ActionMenu from "@screens/Travel/Detail/components/ActionMenu";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import { startIndexes } from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { PackingVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.packing;

// Spec 156 FR 23 ("Web · Tela da mala", "Celular · Mala"): the summary card, the tabs, the person chips and the
// category cards (two columns on wide screens, one on the phone); each card ends with a quick-add field.
function Wide({ vm }: AdaptiveViewProps<PackingVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function personLabel(person: PackingVM["people"][number]): string {
    switch (person.key) {
      case "all":
        return t("travel.packing.person.all");
      case "shared":
        return t("travel.packing.person.shared");
      case "toBuy":
        return t("travel.packing.person.toBuy");
      default:
        return person.testID === "me"
          ? t("travel.packing.person.me")
          : (person.name ?? "");
    }
  }

  function renderSummary() {
    const label = t("travel.packing.counts", vm.counts);

    return (
      <Card>
        <View style={styles.summary}>
          <View style={styles.summaryText}>
            <Text.Heading value={label} />
          </View>
          {vm.counts.toBuy > 0 ? (
            <Badge
              label={t("travel.packing.toBuyCount", { count: vm.counts.toBuy })}
              tone="warning"
            />
          ) : null}
        </View>
        <ProgressBar
          accessibilityLabel={label}
          progress={
            vm.counts.total === 0 ? 0 : vm.counts.packed / vm.counts.total
          }
        />
      </Card>
    );
  }

  function renderGroups() {
    if (vm.groups.length === 0) {
      return (
        <EmptyState
          icon="bag-suitcase"
          message=""
          title={t(
            vm.tab === "packed"
              ? "travel.packing.empty.packed"
              : "travel.packing.empty.missing",
          )}
        />
      );
    }

    const starts = startIndexes(vm.groups.map((group) => group.items.length));

    return (
      <View style={styles.grid}>
        {vm.groups.map((group, groupIndex) => (
          <View key={group.key} style={styles.item}>
            <Card testID={ids.category(groupIndex)}>
              <View style={styles.groupHead}>
                <ColorDot
                  color={packingCategoryMeta(group.preset).color}
                  size={16}
                />
                <View style={styles.groupTitle}>
                  <Text.Heading value={group.name} />
                </View>
                <Text.Caption
                  tone="secondary"
                  value={t("travel.packing.categoryCount", {
                    packed: group.packed,
                    total: group.total,
                  })}
                />
                {vm.canWrite ? (
                  <IconButton
                    accessibilityLabel={t("travel.packing.renameCategory")}
                    name="dots-vertical"
                    onPress={() => vm.onRenameOpen(group.key, group.name)}
                    testID={ids.categoryRename(groupIndex)}
                  />
                ) : null}
              </View>
              {group.items.map((item, itemIndex) => {
                const position = starts[groupIndex] + itemIndex;

                return (
                  <PackingRow
                    canWrite={vm.canWrite}
                    item={item}
                    key={item.id}
                    lookups={vm.lookups}
                    onBought={() => void vm.onBought(item)}
                    onPress={() => vm.onEdit(item)}
                    onToggle={() => void vm.onToggle(item)}
                    testID={ids.item(position)}
                    toggleTestID={ids.itemToggle(position)}
                  />
                );
              })}
              {vm.canWrite ? (
                <TextField
                  label={t("travel.packing.quickAdd", { category: group.name })}
                  onChangeText={(value) => vm.onDraftChange(group.key, value)}
                  onSubmitEditing={() =>
                    void vm.onQuickAdd(group.name, group.key)
                  }
                  placeholder={`${t("travel.packing.quickAdd", { category: group.name })} (Enter)`}
                  returnKeyType="done"
                  testID={ids.quickAdd(groupIndex)}
                  value={vm.drafts[group.key] ?? ""}
                />
              ) : null}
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
          retryLabel={t("travel.packing.retry")}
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
            vm.canWrite ? t("travel.packing.empty.start") : undefined
          }
          icon="bag-suitcase"
          message={t("travel.packing.empty.body")}
          onAction={vm.canWrite ? vm.onApply : undefined}
          testID={ids.empty}
          title={t("travel.packing.empty.title")}
        />
      );
    }

    return (
      <>
        {renderSummary()}
        <SegmentedControl
          accessibilityLabel={t("travel.packing.title")}
          onChange={vm.onTab}
          options={vm.tabs.map((tab) => ({
            label: t(`travel.packing.tab.${tab.value}` as const, {
              count: tab.count,
            }),
            value: tab.value,
          }))}
          testID={ids.tab}
          value={vm.tab}
        />
        <ChipGroup
          mode="single"
          onChange={vm.onPerson}
          options={vm.people.map((person) => ({
            label: personLabel(person),
            testID: ids.person(person.testID),
            value: person.key,
          }))}
          value={vm.person}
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
              accessibilityLabel={t("travel.packing.apply")}
              name="dots-vertical"
              onPress={() => vm.onMenu(true)}
            />
          }
          closeLabel={t("common.actions.close")}
          items={[
            {
              key: "unpack",
              label: t("travel.packing.unpack"),
              onPress: vm.onUnpackRequest,
              testID: ids.unpack,
            },
            {
              key: "save",
              label: t("travel.packing.saveAsTemplate"),
              onPress: vm.onSaveAsTemplate,
              testID: ids.saveAsTemplate,
            },
            {
              key: "apply",
              label: t("travel.packing.apply"),
              onPress: vm.onApply,
              testID: ids.apply,
            },
          ]}
          onClose={() => vm.onMenu(false)}
          title={t("travel.packing.title")}
          visible={vm.menu}
        />
      );
    }

    return (
      <View style={styles.actions}>
        <Button.Secondary
          label={t("travel.packing.unpack")}
          onPress={vm.onUnpackRequest}
          testID={ids.unpack}
        />
        <Button.Secondary
          label={t("travel.packing.saveAsTemplate")}
          onPress={vm.onSaveAsTemplate}
          testID={ids.saveAsTemplate}
        />
        <Button.Secondary
          label={t("travel.packing.apply")}
          onPress={vm.onApply}
          testID={ids.apply}
        />
        <Button.Primary
          label={`+ ${t("travel.packing.add")}`}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      </View>
    );
  }

  const scopeText =
    vm.unpackScope === "TRAVELER"
      ? t("travel.packing.unpackScope.TRAVELER", { name: vm.unpackName })
      : t(`travel.packing.unpackScope.${vm.unpackScope}` as const);

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={renderActions()}
            section="trips"
            subtitle={[
              vm.trip?.name,
              t("travel.packing.tripLength", { days: vm.tripDays }),
              vm.departure
                ? t(vm.departure.key, vm.departure.params)
                : undefined,
            ]
              .filter(Boolean)
              .join(" · ")}
            title={t("travel.packing.title")}
          />
          <Button.Ghost
            inline
            label={t("travel.packing.back")}
            onPress={vm.onBack}
          />
          {vm.trip ? <WeatherHint tripId={vm.trip.id} /> : null}
          {renderBody()}
        </View>
      </Screen>
      {vm.canWrite && compact && !vm.isEmpty ? (
        <Fab
          label={t("travel.packing.add")}
          onPress={vm.onAdd}
          testID={ids.add}
        />
      ) : null}
      {vm.failed || vm.actionFailed ? (
        <Toast
          icon="alert-circle-outline"
          message={t("travel.packing.failed")}
          onHide={vm.onDismissFailure}
          visible
        />
      ) : null}
      <ConfirmDialog
        cancelLabel={t("travel.packing.unpackCancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.packing.unpack")}
        message={`${t("travel.packing.unpackConfirm", { count: vm.unpackCount })} (${scopeText})`}
        onCancel={vm.onUnpackCancel}
        onConfirm={() => void vm.onUnpackConfirm()}
        testID={ids.unpackConfirm}
        title={t("travel.packing.unpack")}
        visible={vm.confirmUnpack}
      />
      {vm.renaming ? (
        <BottomSheet
          closeLabel={t("common.actions.close")}
          footer={
            <Button.Primary
              disabled={vm.renameText.trim() === ""}
              fullWidth
              label={t("travel.packing.renameSave")}
              onPress={() => void vm.onRenameSave()}
              size="lg"
              testID={ids.renameSave}
            />
          }
          onClose={vm.onRenameCancel}
          presentation="inline"
          size="dialog"
          title={t("travel.packing.renameCategory")}
          visible
        >
          <View style={styles.renameBody}>
            <TextField
              autoFocus
              label={t("travel.packing.renameLabel")}
              maxLength={40}
              onChangeText={vm.onRenameText}
              testID={ids.renameInput}
              value={vm.renameText}
            />
          </View>
        </BottomSheet>
      ) : null}
    </>
  );
}

export default Wide;
