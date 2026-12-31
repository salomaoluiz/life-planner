import { View } from "react-native";

import { Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { LinkExpensesVM } from "../hooks";

const ids = routineTestIds.linkExpenses;

// Spec 187 FR 4: what the API refused, under the footer on the dialog and over the list on the sheet: the message of the code and,
// for `ROUTINE_LINK_NOT_ALLOWED`, one line per refused group with the reason.
function SubmitError({ vm }: { vm: LinkExpensesVM }) {
  const { t } = useTranslation();

  if (!vm.errorKey) {
    return null;
  }

  return (
    <View style={{ gap: 4 }}>
      <Text.Caption
        testID={ids.submitError}
        tone="expense"
        value={t(vm.errorKey)}
      />
      {vm.refused.map((line) => (
        <Text.Caption
          key={line.key}
          testID={ids.refused(line.key)}
          tone="expense"
          value={
            line.reasonKey
              ? `${line.description}: ${t(line.reasonKey)}`
              : line.description
          }
        />
      ))}
    </View>
  );
}

export default SubmitError;
