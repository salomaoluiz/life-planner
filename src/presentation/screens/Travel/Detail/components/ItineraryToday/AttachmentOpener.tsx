import { View } from "react-native";

import { BottomSheet, Button, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import useAttachmentOpener from "@screens/Travel/Detail/hooks/useAttachmentOpener";

interface Props {
  bookingId: string;
  count: number;
  testID?: string;
  tripId: string;
}

// Spec 152 FR 24 ("Web · Clipe no cartão da reserva e Abrir anexo no Roteiro hoje"): "Open attachment" next to "Copy
// code"; with more than one it reads "Open attachment (n)" and lists the files by name.
function AttachmentOpener({ bookingId, count, testID, tripId }: Props) {
  const { t } = useTranslation();
  const vm = useAttachmentOpener(bookingId, tripId);

  return (
    <>
      <Button.Secondary
        label={
          count > 1
            ? t("travel.attachments.openAttachmentCount", { count })
            : t("travel.attachments.openAttachment")
        }
        onPress={vm.onPress}
        testID={testID}
      />
      {vm.failed ? (
        <Text.Caption tone="expense" value={t("travel.viewer.error")} />
      ) : null}
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onClose}
        title={t("travel.attachments.title")}
        visible={!!vm.items}
      >
        <View>
          {vm.items?.map((item) => (
            <Button.Ghost
              key={item.id}
              label={`${item.name}.${item.extension}`}
              onPress={() => vm.onPick(item)}
            />
          ))}
        </View>
      </BottomSheet>
    </>
  );
}

export default AttachmentOpener;
