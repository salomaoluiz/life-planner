import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import StockAskCards from "@screens/Routine/components/StockAskCards";
import routineTestIds from "@screens/Routine/testIds";

import { MarkStockVM } from "../hooks";

const ids = routineTestIds.markSheet;

// Spec 186 FR 8-9 (artboards "Web · Marcar feita com estoque", "Celular · Hoje" sheet): the 820 dialog has the cards in two
// columns, the phone sheet one under the other with the confirm and Cancel stacked below.
function Wide({ vm }: AdaptiveViewProps<MarkStockVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={{ gap: compact ? 12 : 16 }}>
        <StockAskCards
          cards={vm.cards}
          compact={compact}
          onQuantityChange={vm.onQuantityChange}
          onToggleSkip={vm.onToggleSkip}
        />
        {vm.errorKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.errorKey)}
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
          fullWidth={compact}
          label={t("routines.stock.ask.confirm")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "dialog" : "footer"}
          strong
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Outline
          fullWidth={compact}
          label={t("routines.stock.ask.cancel")}
          onPress={vm.onCancel}
          size="footer"
          strong
          testID={ids.cancel}
        />
      }
      frame="markStock"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      testID={ids.screen}
      title={vm.title}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
