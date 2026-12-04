import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  Fab,
  ReadOnlyNotice,
  Screen,
  Toast,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import { INVESTMENT_OVERVIEW_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";

import GroupCard from "../components/GroupCard";
import { MatrixVM } from "../hooks";
import {
  ALL_CLASSES,
  ARCHIVED_FILTER,
  MATRIX_CLASSES,
} from "../models/matrixModel";
import useStyles from "../styles";
import matrixTestIds from "../testIds";

function Wide({ vm }: AdaptiveViewProps<MatrixVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const choices = translateChoices(vm.ownerChoices, t);
  const classOptions = [
    {
      count: vm.counts.all,
      label: t("investment.matrix.allClasses"),
      value: ALL_CLASSES,
    },
    ...MATRIX_CLASSES.map((assetClass) => ({
      count: vm.counts.byClass[assetClass] ?? 0,
      label: t(`investment.classGroup.${assetClass}` as TranslationKeys),
      value: assetClass as string,
    })),
    {
      count: vm.counts.archived,
      label: t("investment.matrix.archived"),
      value: ARCHIVED_FILTER,
    },
  ];

  function renderBody() {
    if (vm.needsOwner) {
      return (
        <EmptyState
          icon="account-outline"
          message={t("investment.matrix.pickOwner")}
          testID={matrixTestIds.pickOwner}
          title={t("investment.allocation.pickOwner")}
        />
      );
    }
    if (vm.isError) {
      return (
        <ErrorState
          message={t("investment.matrix.error")}
          onRetry={vm.onRetry}
          retryLabel={t("investment.reviews.retry")}
          testID={matrixTestIds.errorRetry}
        />
      );
    }
    if (vm.isLoading || !vm.data) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <View style={styles.blocks}>
          <EmptyState
            actionLabel={t("investment.matrix.template.action")}
            icon="clipboard-check-outline"
            message={t("investment.matrix.empty.body")}
            onAction={vm.onTemplate}
            testID={matrixTestIds.emptyTemplate}
            title={t("investment.matrix.empty.title")}
          />
          <View style={styles.toolbar}>
            <Button.Secondary
              label={t("investment.matrix.fromScratch")}
              onPress={vm.onNewGroup}
              testID={matrixTestIds.emptyScratch}
            />
            {vm.hasOtherOwners ? (
              <Button.Ghost
                label={t("investment.matrix.copyFrom")}
                onPress={vm.onCopy}
                testID={matrixTestIds.copy}
              />
            ) : null}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.blocks}>
        <ChipGroup
          layout="scroll"
          mode="single"
          onChange={vm.onClassFilterChange}
          options={classOptions}
          testID={matrixTestIds.classChip}
          value={vm.classFilter}
        />
        <View style={styles.grid}>
          {vm.groups.map((group) => (
            <GroupCard
              group={group}
              key={group.id}
              onArchive={vm.onArchive}
              onDuplicate={vm.onDuplicate}
              onEdit={vm.onEdit}
              onMove={vm.onMove}
              onReactivate={vm.onReactivate}
            />
          ))}
        </View>
      </View>
    );
  }

  return (
    <Screen
      maxWidth={INVESTMENT_OVERVIEW_MAX_WIDTH}
      overlay={
        <>
          <Toast
            icon="lock-outline"
            message={t("family.archived.readOnly")}
            onHide={vm.readOnlyScope.onToastHide}
            visible={vm.readOnlyScope.toastVisible}
          />
          {vm.ownerId && vm.data && !vm.isEmpty ? (
            <Fab
              label={t("investment.matrix.newGroup")}
              onPress={vm.onNewGroup}
              testID={matrixTestIds.newGroup}
            />
          ) : null}
        </>
      }
      scroll
      testID={matrixTestIds.screen}
    >
      <SectionHeader section="matrix" testID={matrixTestIds.section} />
      <View style={styles.blocks}>
        <View style={styles.head}>
          <ChipGroup
            layout="scroll"
            mode="single"
            onChange={vm.onOwnerFilterChange}
            options={choices}
            testID={matrixTestIds.ownerFilter}
            value={vm.ownerFilter}
          />
          {vm.ownerId && vm.data && !vm.isEmpty ? (
            <View style={styles.toolbar}>
              {vm.hasOtherOwners ? (
                <Button.Ghost
                  icon="content-copy"
                  label={t("investment.matrix.copyFrom")}
                  onPress={vm.onCopy}
                  testID={matrixTestIds.copy}
                />
              ) : null}
              <Button.Secondary
                icon="plus"
                label={t("investment.matrix.newGroup")}
                onPress={vm.onNewGroup}
              />
            </View>
          ) : null}
        </View>
        {vm.readOnlyScope.readOnly ? (
          <ReadOnlyNotice message={t("family.archived.banner")} />
        ) : null}
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
