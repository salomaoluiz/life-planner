import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import Icon, { IconButton } from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ImageViewerLabels {
  close: string;
  next: string;
  openPdf: string;
  pdfHint: string;
  prev: string;
  zoomIn: string;
  zoomOut: string;
}

export interface ImageViewerProps {
  /** Extra header actions (rename, download, share, delete) */
  actions?: React.ReactNode;
  /** `pdf` shows the hint and the open button instead of the image */
  kind: "image" | "pdf";
  labels: ImageViewerLabels;
  /** "{{size}} · uploaded by {{name}} on {{date}}" */
  meta?: string;
  onClose: () => void;
  onNext?: () => void;
  onOpenPdf?: () => void;
  onPrev?: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  /** "{{n}} of {{total}}" */
  position?: string;
  testID?: string;
  title: React.ReactNode;
  /** The image URL (signed) */
  uri?: string;
  /** 0.5-3 */
  zoom: number;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

// Spec 152 FR 17 ("Web · Visualizador de imagem", "Celular · Visualizador"): a dark full-window overlay, the name and the
// meta in the header, the image scaled by the zoom in the middle with the previous / next arrows, the zoom controls
// in the footer.
function ImageViewer(props: ImageViewerProps) {
  const { colors, radius, spacing } = useKitTheme();
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, props.zoom));
  const percent = Math.round(zoom * 100);
  const styles = StyleSheet.create({
    actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    arrows: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      left: spacing.sm,
      position: "absolute",
      right: spacing.sm,
      top: "45%",
    },
    body: {
      alignItems: "center",
      flex: 1,
      justifyContent: "center",
      minHeight: 320,
      overflow: "hidden",
    },
    footer: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.md,
      justifyContent: "center",
      padding: spacing.sm,
    },
    header: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      padding: spacing.sm,
    },
    image: { height: "100%", transform: [{ scale: zoom }], width: "100%" },
    pdf: { alignItems: "center", gap: spacing.sm, padding: spacing.lg },
    root: {
      backgroundColor: colors.background,
      borderRadius: radius.md,
      minHeight: 440,
    },
    title: { flex: 1, gap: 2 },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.header}>
        <View style={styles.title}>
          {props.title}
          {props.meta ? (
            <Text.Caption tone="secondary" value={props.meta} />
          ) : null}
        </View>
        <View style={styles.actions}>{props.actions}</View>
        <IconButton
          accessibilityLabel={props.labels.close}
          name="close"
          onPress={props.onClose}
          testID={props.testID && `${props.testID}-close`}
        />
      </View>
      <View style={styles.body}>
        {props.kind === "pdf" || !props.uri ? (
          <View style={styles.pdf}>
            <Icon color={colors.textSecondary} name="file-pdf-box" size={24} />
            <Text.Caption tone="secondary" value={props.labels.pdfHint} />
            {props.onOpenPdf ? (
              <Button.Primary
                label={props.labels.openPdf}
                onPress={props.onOpenPdf}
                testID={props.testID && `${props.testID}-open-pdf`}
              />
            ) : null}
          </View>
        ) : (
          <Image
            accessibilityIgnoresInvertColors
            contentFit="contain"
            source={{ uri: props.uri }}
            style={styles.image}
            testID={props.testID && `${props.testID}-image`}
          />
        )}
        <View pointerEvents="box-none" style={styles.arrows}>
          {props.onPrev ? (
            <IconButton
              accessibilityLabel={props.labels.prev}
              name="chevron-left"
              onPress={props.onPrev}
              testID={props.testID && `${props.testID}-prev`}
            />
          ) : (
            <View />
          )}
          {props.onNext ? (
            <IconButton
              accessibilityLabel={props.labels.next}
              name="chevron-right"
              onPress={props.onNext}
              testID={props.testID && `${props.testID}-next`}
            />
          ) : (
            <View />
          )}
        </View>
      </View>
      <View style={styles.footer}>
        <IconButton
          accessibilityLabel={props.labels.zoomOut}
          name="minus"
          onPress={props.onZoomOut}
          testID={props.testID && `${props.testID}-zoom-out`}
        />
        <Text.Caption value={`${percent}%`} />
        <IconButton
          accessibilityLabel={props.labels.zoomIn}
          name="plus"
          onPress={props.onZoomIn}
          testID={props.testID && `${props.testID}-zoom-in`}
        />
        {props.position ? (
          <Text.Caption tone="secondary" value={props.position} />
        ) : null}
      </View>
    </View>
  );
}

export { MAX_ZOOM, MIN_ZOOM };
export default ImageViewer;
