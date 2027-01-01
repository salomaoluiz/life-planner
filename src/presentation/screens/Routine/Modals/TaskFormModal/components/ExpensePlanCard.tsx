import { View } from "react-native";

import {
  AmountInput,
  Badge,
  Button,
  CategoryTreeField,
  PreviewPanel,
  SelectField,
  SwitchCard,
  Text,
  TextField,
  TreeNode,
  useTreePickerLabels,
  WarnPanel,
} from "@components";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import routineTestIds from "@screens/Routine/testIds";

import { ExpensePlanForm } from "../models/expensePlanForm";

export interface ExpensePlanCardProps {
  categoryNodes: TreeNode[];
  compact: boolean;
  currency: CurrencyCode;
  // The ended plan's reason text and its last value, formatted by the view model.
  endedLastValue?: string;
  endedReasonKey?: TranslationKeys;
  // The refusal of the API (the text of its code), shown under the card and keeping the form.
  errorKey?: TranslationKeys;
  form: ExpensePlanForm;
  // A switched on card with a missing field (after the first save attempt).
  invalid: boolean;
  onChange: (values: Partial<ExpensePlanForm>) => void;
  onNewPlan: () => void;
  // "Next: Sep 12 · R$ 350,00 · then every 6 months" (empty while the value is not typed).
  preview: string;
  sourceOptions: ExpensePlanSourceOption[];
  taskName: string;
}

export interface ExpensePlanSourceOption {
  description?: string;
  label: string;
  // `ACCOUNT:<id>` or `CARD:<id>`.
  value: string;
}

const ids = routineTestIds.taskForm;

// Spec 188 FR 1 (artboards "Web · Tarefa: despesa recorrente", "Mobile · Tarefa: despesa recorrente", "Web · Estados"): the
// "Recurring expense" card below the schedule. Off: the switch and its hint. On: value, category, account or card, description,
// the preview line and the amber note. An ended plan is history with its reason and "Set a new plan".
function ExpensePlanCard(props: ExpensePlanCardProps) {
  const { t } = useTranslation();
  const categoryLabels = useTreePickerLabels("category");
  const { form } = props;

  if (form.ended) {
    return (
      <View style={{ gap: 12 }} testID={ids.expensePlan}>
        <View style={{ gap: 12 }} testID={ids.expensePlanEnded}>
          <View
            style={{
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text.Body
              size={props.compact ? 14 : 15}
              value={t("routines.expensePlan.title")}
              weight="800"
            />
            <Badge
              label={t("routines.expensePlan.ended.badge")}
              size="tag"
              tone="warning"
            />
          </View>
          {props.endedReasonKey ? (
            <WarnPanel
              body={`${t(props.endedReasonKey)} ${t("routines.expensePlan.ended.hint")}`}
              tone="amber"
            />
          ) : null}
          {props.endedLastValue ? (
            <Text.Caption
              tone="secondary"
              value={props.endedLastValue}
              weight="700"
            />
          ) : null}
          <Button.Primary
            fullWidth
            label={t("routines.expensePlan.newPlan")}
            onPress={props.onNewPlan}
            size="lg"
            testID={ids.expensePlanNewPlan}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }} testID={ids.expensePlan}>
      <SwitchCard
        body={t("routines.expensePlan.hint")}
        compact={props.compact}
        onToggle={(on) => props.onChange({ on })}
        testID={ids.expensePlanSwitch}
        title={t("routines.expensePlan.title")}
        value={form.on}
      >
        {form.on ? (
          <View style={{ gap: 12 }}>
            <AmountInput
              currency={props.currency}
              error={
                props.invalid && form.valueCents <= 0
                  ? t("routines.expensePlan.value")
                  : undefined
              }
              label={t("routines.expensePlan.value")}
              onChange={(valueCents) => props.onChange({ valueCents })}
              testID={ids.expensePlanValue}
              tone="expense"
              value={form.valueCents}
            />
            <CategoryTreeField
              archivedLabel={t("financial.accounts.archivedLabel")}
              error={
                props.invalid && form.categoryId === ""
                  ? t("routines.expensePlan.category")
                  : undefined
              }
              label={t("routines.expensePlan.category")}
              labels={categoryLabels}
              mode="single"
              nodes={props.categoryNodes}
              onChange={(categoryId) =>
                props.onChange({ categoryId: categoryId ?? "" })
              }
              testID={ids.expensePlanCategory}
              value={form.categoryId === "" ? undefined : form.categoryId}
            />
            {props.sourceOptions.length === 0 ? (
              <Text.Caption
                testID={ids.expensePlanSource}
                tone="secondary"
                value={t("routines.expensePlan.noSource")}
              />
            ) : (
              <SelectField
                closeLabel={t("common.actions.close")}
                error={
                  props.invalid && form.sourceId === ""
                    ? t("routines.expensePlan.source")
                    : undefined
                }
                label={t("routines.expensePlan.source")}
                onChange={(value) => {
                  const [kind, id] = value.split(":");

                  props.onChange({
                    sourceId: id,
                    sourceKind: kind === "CARD" ? "CARD" : "ACCOUNT",
                  });
                }}
                options={props.sourceOptions}
                sheetTitle={t("routines.expensePlan.source")}
                testID={ids.expensePlanSource}
                value={
                  form.sourceId === ""
                    ? undefined
                    : `${form.sourceKind}:${form.sourceId}`
                }
              />
            )}
            <TextField
              label={t("routines.expensePlan.description")}
              maxLength={120}
              onChangeText={(description) => props.onChange({ description })}
              placeholder={props.taskName}
              testID={ids.expensePlanDescription}
              value={form.description}
            />
            {props.preview ? (
              <PreviewPanel
                strong
                testID={ids.expensePlanPreview}
                value={props.preview}
                variant="compact"
              />
            ) : null}
          </View>
        ) : null}
      </SwitchCard>
      {form.on ? (
        <WarnPanel body={t("routines.expensePlan.warn")} tone="amber" />
      ) : null}
      {props.errorKey ? (
        <Text.Caption
          testID={ids.expensePlanError}
          tone="expense"
          value={t(props.errorKey)}
        />
      ) : null}
    </View>
  );
}

export default ExpensePlanCard;
