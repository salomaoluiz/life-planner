import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  AmountText,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DateField,
  ErrorState,
  FormColumns,
  IconButton,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { TripSavingsVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.savings.modal;

// Spec 161 section 8 ("Meta de economia"): web and tablet a two column dialog (the fields and the sources on the
// left, the plan preview and the amount per month on the right), the phone a one column sheet.
function Wide({ vm }: AdaptiveViewProps<TripSavingsVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  function renderPicker() {
    return (
      <View style={styles.sources}>
        <Text.Overline value={t("travel.savings.picker.title")} />
        {vm.isLoadingCandidates ? <Skeleton.Card /> : null}
        {vm.picking === "ACCOUNT" ? (
          <>
            <Text.BodyStrong value={t("travel.savings.picker.accounts")} />
            {vm.accountCandidates.map((account) => (
              <View key={account.id} style={styles.pickerRow}>
                <View style={styles.sourceName}>
                  <Text.Body value={account.name} />
                  <Text.Caption
                    tone="secondary"
                    value={formatAmount(
                      account.balance,
                      vm.languageTag,
                      account.currency as "BRL",
                    )}
                  />
                </View>
                <Button.Secondary
                  label={t("travel.savings.addAccount")}
                  onPress={() => vm.onAddAccount(account.id)}
                  testID={ids.candidate(account.id)}
                />
              </View>
            ))}
          </>
        ) : (
          <>
            <Text.BodyStrong value={t("travel.savings.picker.investments")} />
            {vm.assetCandidates.map((asset) => (
              <View key={asset.id} style={styles.pickerRow}>
                <View style={styles.sourceName}>
                  <Text.Body value={asset.name} />
                  <Text.Caption tone="secondary" value={brl(asset.value)} />
                </View>
                <Button.Secondary
                  label={t("travel.savings.addAsset")}
                  onPress={() => vm.onAddAsset(asset.id)}
                  testID={ids.candidate(asset.id)}
                />
              </View>
            ))}
          </>
        )}
        {!vm.isLoadingCandidates &&
        (vm.picking === "ACCOUNT"
          ? vm.accountCandidates.length === 0
          : vm.assetCandidates.length === 0) ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.savings.picker.empty")}
          />
        ) : null}
        <Button.Ghost
          inline
          label={t("common.actions.close")}
          onPress={() => vm.onPick(undefined)}
        />
      </View>
    );
  }

  function renderSources() {
    return (
      <View style={styles.sources}>
        <Text.Overline value={t("travel.savings.sources")} />
        {vm.sources.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.savings.sourcesEmpty")}
          />
        ) : null}
        {vm.sources.map((source, index) => (
          <View
            key={source.id}
            style={styles.source}
            testID={ids.source(index)}
          >
            <View style={styles.sourceName}>
              <Text.BodyStrong value={source.name} />
              <Text.Caption tone="secondary" value={brl(source.value)} />
            </View>
            <View style={styles.cap}>
              <AmountInput
                currency="BRL"
                label={t("travel.savings.cap")}
                onChange={(cents) => vm.onCapChange(source.id, cents)}
                size="compact"
                testID={ids.cap(index)}
                value={source.cap ?? 0}
              />
            </View>
            <IconButton
              accessibilityLabel={t("travel.savings.removeSource", {
                name: source.name,
              })}
              name="close"
              onPress={() => vm.onSourceRemove(source.id)}
              testID={ids.sourceRemove(index)}
            />
          </View>
        ))}
        <View style={styles.toolbar}>
          <Button.Secondary
            disabled={vm.maxSources}
            label={t("travel.savings.addAccount")}
            onPress={() => vm.onPick("ACCOUNT")}
            testID={ids.addAccount}
          />
          <Button.Secondary
            disabled={vm.maxSources}
            label={t("travel.savings.addAsset")}
            onPress={() => vm.onPick("ASSET")}
            testID={ids.addAsset}
          />
        </View>
        <Text.Caption
          tone="secondary"
          value={t("travel.savings.sourcesHint")}
        />
      </View>
    );
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        <Checkbox
          checked={vm.followBudget}
          disabled={vm.budgetTotal === null}
          label={t("travel.savings.followBudget")}
          onChange={vm.onFollowToggle}
          testID={ids.followBudget}
        />
        {vm.budgetTotal !== null ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.savings.followBudgetHint", {
              amount: brl(vm.budgetTotal),
            })}
          />
        ) : null}
        <View style={styles.fields}>
          <View style={styles.field}>
            <AmountInput
              currency="BRL"
              disabled={vm.followBudget}
              label={t("travel.savings.target")}
              onChange={vm.onTargetChange}
              testID={ids.target}
              value={vm.targetCents}
            />
            {vm.ideaEstimateText ? (
              <Button.Ghost
                inline
                label={t("travel.idea.estimate.savingsRef", {
                  amount: vm.ideaEstimateText,
                })}
                onPress={vm.onUseIdeaEstimate}
                testID={ids.ideaEstimate}
              />
            ) : null}
          </View>
          <View style={styles.field}>
            <DateField
              label={t("travel.savings.deadline")}
              maxDate={vm.startDate ? toPickerDate(vm.startDate) : undefined}
              onChange={vm.onDeadlineChange}
              testID={ids.deadline}
              value={vm.deadline ? toPickerDate(vm.deadline) : undefined}
            />
          </View>
        </View>
        <Text.Caption
          tone="secondary"
          value={t("travel.savings.deadlineHint")}
        />
        {vm.picking ? renderPicker() : renderSources()}
      </View>
    );
  }

  function renderRight() {
    const preview = vm.preview;

    return (
      <View style={styles.column}>
        <Text.Overline value={t("travel.savings.preview")} />
        <Card testID={ids.preview}>
          <View style={styles.preview}>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.savings.target")} />
              <Text.BodyStrong value={brl(preview.target)} />
            </View>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.savings.previewPaid")} />
              <Text.Body value={`− ${brl(preview.alreadyPaid)}`} />
            </View>
            <View style={styles.previewRow}>
              <Text.Body value={t("travel.savings.previewSaved")} />
              <Text.Body value={`− ${brl(preview.saved)}`} />
            </View>
            <View style={styles.previewRow}>
              <Text.BodyStrong value={t("travel.savings.leftToSave")} />
              <Text.BodyStrong value={brl(preview.left)} />
            </View>
          </View>
        </Card>
        <Card accent testID={ids.previewPerMonth}>
          <View style={styles.preview}>
            <Text.Caption
              tone="secondary"
              value={t("travel.savings.perMonth")}
            />
            <AmountText
              currency="BRL"
              size="display"
              value={preview.perMonth}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.savings.planRange", {
                count: preview.monthsLeft,
                date: vm.deadline,
              })}
            />
          </View>
        </Card>
        {preview.planOnly ? (
          <Text.Caption tone="secondary" value={t("travel.savings.planOnly")} />
        ) : null}
        {vm.errorKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.errorKey)}
          />
        ) : null}
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
        {vm.canDelete ? (
          <Button.Destructive
            inline
            label={t("travel.savings.delete")}
            onPress={vm.onDeleteRequest}
            testID={ids.delete}
          />
        ) : null}
      </View>
    );
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.savings.error")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
          testID={travelTestIds.savings.error}
        />
      );
    }

    return (
      <FormColumns
        left={renderLeft()}
        leftFlex={1}
        right={renderRight()}
        rightFlex={1}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading}
          fullWidth
          label={t("travel.savings.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.savings.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="wizard"
      subtitle={vm.tripName}
      testID={ids.sheet}
      title={t("travel.savings.title")}
      visible
    >
      {renderBody()}
      <ConfirmDialog
        cancelLabel={t("travel.savings.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.savings.delete")}
        loading={vm.isRemoving}
        message={t("travel.savings.deleteConfirm")}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.savings.delete")}
        visible={vm.confirmingDelete}
      />
    </BottomSheet>
  );
}

export default Wide;
