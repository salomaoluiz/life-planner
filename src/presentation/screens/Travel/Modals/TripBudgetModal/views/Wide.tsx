import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  AmountText,
  BottomSheet,
  Button,
  Card,
  CategoryTreeField,
  Chip,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  IconButton,
  IconTile,
  Switch,
  Text,
  useTreePickerLabels,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { TripBudgetVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.budget.form;

// Spec 146 section 8 ("Montar orçamento"): web and tablet a two column dialog (add a category and the suggestions on the
// left, the lines with their amounts, Others and the total on the right), the phone a one column sheet.
function Wide({ vm }: AdaptiveViewProps<TripBudgetVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const categoryLabels = useTreePickerLabels("category");

  function brl(cents: number): string {
    return formatAmount(cents, vm.languageTag, "BRL");
  }

  // Spec 147 FR 4: "In daily" is a switch with a visible label on every line and on Others.
  function renderDaily(
    label: string,
    value: boolean,
    onToggle: (inDaily: boolean) => void,
    testID: string,
  ) {
    return (
      <View accessibilityLabel={label} style={styles.dailySwitch}>
        <Switch initialStatus={value} onToggle={onToggle} testID={testID} />
        <Text.Caption
          tone="secondary"
          value={t("travel.budget.form.inDaily")}
        />
      </View>
    );
  }

  function renderChips(
    title: string,
    list: TripBudgetVM["usedInTrip"],
    testId: (index: number) => string,
  ) {
    if (list.length === 0) {
      return null;
    }

    return (
      <View style={styles.column}>
        <Text.Overline value={title} />
        <View style={styles.chips}>
          {list.map((category, index) => (
            <Chip
              colorDot={category.color}
              key={category.id}
              label={category.name}
              onPress={() => vm.onAddSuggestion(category)}
              testID={testId(index)}
              variant="add"
            />
          ))}
        </View>
      </View>
    );
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        <CategoryTreeField
          archivedLabel={t("travel.budget.archived")}
          label={t("travel.budget.form.addCategory")}
          labels={categoryLabels}
          mode="single"
          nodes={vm.categoryNodes}
          onChange={vm.onAddCategory}
          testID={ids.addCategory}
          value={undefined}
        />
        {renderChips(
          t("travel.budget.form.usedInTrip"),
          vm.usedInTrip,
          ids.suggestion,
        )}
        {renderChips(
          t("travel.budget.form.pastTrips"),
          vm.pastTrips,
          ids.pastTrip,
        )}
        <Card>
          <Text.Caption
            tone="secondary"
            value={t("travel.budget.form.subtreeHint")}
          />
        </Card>
        <Card testID={ids.dailyCard}>
          <View style={styles.daily}>
            <Text.BodyStrong value={t("travel.budget.form.dailyTitle")} />
            <Text.Caption
              tone="secondary"
              value={t("travel.budget.form.dailyBody")}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.budget.form.dailyBody2")}
            />
            <Text.BodyStrong
              value={t("travel.budget.form.dailyTotal", {
                amount: brl(vm.dailyTotal),
              })}
            />
            {vm.tripDays > 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.budget.form.dailyPerDay", {
                  amount: brl(vm.dailyPerDay),
                  count: vm.tripDays,
                })}
              />
            ) : null}
          </View>
        </Card>
      </View>
    );
  }

  function renderRight() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.budget.error")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
          testID={travelTestIds.budget.error}
        />
      );
    }

    return (
      <View style={styles.column}>
        <View style={styles.lines}>
          {vm.lines.length === 0 ? (
            <Text.Caption
              tone="secondary"
              value={t("travel.budget.form.linesEmpty")}
            />
          ) : null}
          {vm.lines.map((line, index) => (
            <View
              key={line.categoryId}
              style={styles.line}
              testID={ids.line(index)}
            >
              <IconTile color={line.tint} name={line.icon} />
              <View style={styles.lineName}>
                <Text.BodyStrong value={line.name} />
                {line.archived ? (
                  <Text.Caption
                    tone="secondary"
                    value={t("travel.budget.archived")}
                  />
                ) : null}
              </View>
              <View style={styles.amount}>
                <AmountInput
                  currency="BRL"
                  label={t("travel.budget.form.amount")}
                  onChange={(cents) =>
                    vm.onAmountChange(line.categoryId, cents)
                  }
                  size="compact"
                  testID={ids.amount(index)}
                  value={line.amount}
                />
              </View>
              {renderDaily(
                t("travel.budget.form.inDailyA11y", { name: line.name }),
                line.inDaily,
                (inDaily) => vm.onDailyToggle(line.categoryId, inDaily),
                ids.inDaily(index),
              )}
              <IconButton
                accessibilityLabel={t("travel.budget.form.moveUp", {
                  name: line.name,
                })}
                disabled={index === 0}
                name="chevron-up"
                onPress={() => vm.onLineMove(index, -1)}
              />
              <IconButton
                accessibilityLabel={t("travel.budget.form.moveDown", {
                  name: line.name,
                })}
                disabled={index === vm.lines.length - 1}
                name="chevron-down"
                onPress={() => vm.onLineMove(index, 1)}
              />
              <IconButton
                accessibilityLabel={t("travel.budget.form.removeLine", {
                  name: line.name,
                })}
                name="close"
                onPress={() => vm.onLineRemove(line.categoryId)}
                testID={ids.lineRemove(index)}
              />
            </View>
          ))}
          <View style={styles.line}>
            <IconTile name="dots-horizontal" />
            <View style={styles.lineName}>
              <Text.BodyStrong value={t("travel.budget.other")} />
              <Text.Caption
                tone="secondary"
                value={t("travel.budget.form.otherOptional")}
              />
            </View>
            <View style={styles.amount}>
              <AmountInput
                currency="BRL"
                label={t("travel.budget.other")}
                onChange={vm.onOtherChange}
                size="compact"
                testID={ids.otherAmount}
                value={vm.otherAmount}
              />
            </View>
            {renderDaily(
              t("travel.budget.form.inDailyA11y", {
                name: t("travel.budget.other"),
              }),
              vm.otherInDaily,
              vm.onOtherDailyToggle,
              ids.otherInDaily,
            )}
          </View>
        </View>
        <Card accent testID={ids.total}>
          <View style={styles.totalBox}>
            <View style={styles.total}>
              <Text.BodyStrong value={t("travel.budget.form.total")} />
              <AmountText currency="BRL" size="heading" value={vm.total} />
            </View>
            {vm.ideaEstimateText ? (
              <Text.Caption
                testID={ids.ideaEstimate}
                tone="secondary"
                value={t("travel.idea.estimate.budgetRef", {
                  amount: vm.ideaEstimateText,
                })}
              />
            ) : null}
          </View>
        </Card>
        <Text.Caption
          tone="secondary"
          value={t("travel.budget.form.dailyTotal", {
            amount: brl(vm.dailyTotal),
          })}
        />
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
        {vm.canRemove ? (
          <Button.Destructive
            inline
            label={t("travel.budget.form.remove")}
            onPress={vm.onRemoveRequest}
            testID={ids.remove}
          />
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading}
          fullWidth
          label={t("travel.budget.form.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.budget.form.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="wizard"
      subtitle={
        vm.currency
          ? t("travel.budget.form.subtitle", {
              currency: vm.currency as CurrencyCode,
            })
          : t("travel.budget.form.subtitleBrl")
      }
      testID={ids.sheet}
      title={t("travel.budget.form.title", { name: vm.tripName })}
      visible
    >
      <FormColumns left={renderLeft()} leftWidth={240} right={renderRight()} />
      <ConfirmDialog
        cancelLabel={t("travel.budget.form.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.budget.form.remove")}
        loading={vm.isRemoving}
        message={t("travel.budget.form.removeConfirm")}
        onCancel={vm.onRemoveCancel}
        onConfirm={vm.onRemoveConfirm}
        testID={ids.removeConfirm}
        title={t("travel.budget.form.remove")}
        visible={vm.confirmingRemove}
      />
    </BottomSheet>
  );
}

export default Wide;
