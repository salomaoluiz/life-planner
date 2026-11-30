import { useState } from "react";
import { View } from "react-native";

import { Button, CameraViewport, Text } from "@components";
import {
  BarcodeScannerView,
  useScannerPermission,
  vibrateOnScan,
} from "@infrastructure/barcodeScanner";
import { useTranslation } from "@presentation/i18n";

import stockItemFormTestIds from "../testIds";

const HEIGHT = 200;

interface Props {
  onClose: () => void;
  onScanned: (code: string) => void;
}

// The camera under the code field of the form: one read fills the field and closes it (spec 121 FR 4).
function InlineScanner({ onClose, onScanned }: Props) {
  const { t } = useTranslation();
  const scanner = useScannerPermission();
  // The web asks for the camera when the stream opens, so a refusal arrives here (spec 128 FR 7).
  const [failure, setFailure] = useState<"denied" | "unavailable">();
  const status = failure ?? scanner.status;

  return (
    <View testID={stockItemFormTestIds.inlineScanner}>
      <CameraViewport height={HEIGHT} showGuide={status === "granted"}>
        {status === "granted" ? (
          <BarcodeScannerView
            onError={setFailure}
            onScan={(scanned) => {
              vibrateOnScan();
              onScanned(scanned.code);
            }}
          />
        ) : (
          <Text.Body
            value={t(
              status === "denied"
                ? "stock.barcode.permissionDenied"
                : "stock.barcode.cameraUnavailable",
            )}
          />
        )}
      </CameraViewport>
      <Button.Secondary
        label={t("common.actions.close")}
        onPress={onClose}
        testID={stockItemFormTestIds.inlineScannerClose}
      />
    </View>
  );
}

export default InlineScanner;
