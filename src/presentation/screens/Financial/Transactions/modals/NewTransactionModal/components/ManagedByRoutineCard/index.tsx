import { View } from "react-native";

import { Button, Callout, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import transactionFormTestIds from "@screens/Financial/Transactions/modals/NewTransactionModal/testIds";

interface Props {
  // The open occurrence cannot be deleted here: it is skipped in the routine.
  isOpenOccurrence: boolean;
  onEditInRoutine: () => void;
  onSkipInRoutine: () => void;
  routineName: string;
}

// Spec 188 FR 14-15 (artboard "Web · Editar ocorrência conduzida pela rotina"): the soft accent card of a series a routine task drives:
// who manages it, "Edit in the routine" and, on the open occurrence, "Skip in the routine".
function ManagedByRoutineCard(props: Props) {
  const { t } = useTranslation();

  return (
    <Callout testID={transactionFormTestIds.managedByRoutine} tone="accent">
      <Text.Body
        size={13}
        value={t("financial.transactions.managedByRoutine", {
          routine:
            props.routineName || t("financial.transactions.routine.label"),
        })}
        weight="800"
      />
      <Text.Caption
        tone="secondary"
        value={t("financial.transactions.scopeManagedHint")}
        weight="600"
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Button.Secondary
          label={t("financial.transactions.editInRoutine")}
          onPress={props.onEditInRoutine}
          testID={transactionFormTestIds.editInRoutine}
        />
        {props.isOpenOccurrence ? (
          <Button.Ghost
            label={t("financial.transactions.skipInRoutine")}
            onPress={props.onSkipInRoutine}
            testID={transactionFormTestIds.skipInRoutine}
          />
        ) : null}
      </View>
    </Callout>
  );
}

export default ManagedByRoutineCard;
