import { BottomSheet, Button } from "@components";
import { useTranslation } from "@presentation/i18n";

import { SourceView } from "../hooks";
import testIds from "../testIds";
import SourceFields, { SourceFieldsProps } from "./SourceFields";

interface Props extends Omit<SourceFieldsProps, "source"> {
  onClose: () => void;
  source?: SourceView;
}

// Spec 168 FR 27 (mobile): a source opens a small sheet with its mode and cap.
function SourceSheet({ onClose, source, ...fields }: Props) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("financial.goals.form.sheetApply")}
          onPress={onClose}
          size="lg"
        />
      }
      onClose={onClose}
      size="dialog"
      testID={testIds.sourceSheet}
      title={source?.name ?? t("financial.goals.form.sheetTitle")}
      visible={!!source}
    >
      {source ? <SourceFields {...fields} source={source} /> : null}
    </BottomSheet>
  );
}

export default SourceSheet;
