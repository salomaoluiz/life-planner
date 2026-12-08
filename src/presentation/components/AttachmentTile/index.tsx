import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import Icon, { IconButton } from "@components/Icon";
import ProgressBar from "@components/ProgressBar";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface AttachmentTileProps {
  /** `Open <name>, <size>` */
  accessibilityLabel: string;
  /** Shown under a failed tile */
  failedLabel?: string;
  kind: "image" | "pdf";
  /** `grid` fills its cell (web), `strip` is 104 px wide (phone) */
  layout?: "grid" | "strip";
  name: string;
  onLongPress?: () => void;
  onPress?: () => void;
  onRemove?: () => void;
  onRetry?: () => void;
  /** Only for `state="uploading"`, 0-100 */
  percent?: number;
  removeLabel?: string;
  /** Overrides `${testID}-remove` */
  removeTestID?: string;
  retryLabel?: string;
  /** Overrides `${testID}-retry` */
  retryTestID?: string;
  sizeLabel: string;
  state?: "done" | "failed" | "uploading";
  testID?: string;
  /** Image URL (signed or local); a PDF shows its badge instead */
  thumbUrl?: string;
  uploadingLabel?: string;
}

const STRIP_WIDTH = 104;
const THUMB_HEIGHT = 78;

// Spec 152 FR 22 ("Web · Reserva com anexos"): a thumbnail or the PDF badge, the name with ellipsis, the size and the
// remove button; an uploading tile shows its progress and a failed one "Try again".
function AttachmentTile(props: AttachmentTileProps) {
  const { colors, radius, spacing } = useKitTheme();
  const state = props.state ?? "done";
  const styles = StyleSheet.create({
    badge: {
      backgroundColor: colors.expenseSoft,
      borderRadius: radius.sm,
      paddingHorizontal: spacing.xs,
      paddingVertical: 2,
    },
    body: { gap: 2, padding: spacing.xs },
    footer: { alignItems: "center", flexDirection: "row" },
    image: { height: THUMB_HEIGHT, width: "100%" },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.md,
      borderWidth: 1,
      overflow: "hidden",
      width: props.layout === "strip" ? STRIP_WIDTH : "100%",
    },
    size: { flex: 1 },
    thumb: {
      alignItems: "center",
      backgroundColor: colors.surfaceRaised,
      height: THUMB_HEIGHT,
      justifyContent: "center",
    },
  });

  function renderThumb() {
    if (props.kind === "image" && props.thumbUrl) {
      return (
        <Image
          accessibilityIgnoresInvertColors
          contentFit="cover"
          source={{ uri: props.thumbUrl }}
          style={styles.image}
        />
      );
    }

    return (
      <View style={styles.thumb}>
        {props.kind === "pdf" ? (
          <View style={styles.badge}>
            <Text.Caption tone="expense" value="PDF" />
          </View>
        ) : (
          <Icon color={colors.textSecondary} name="image-outline" size={24} />
        )}
      </View>
    );
  }

  function renderFooter() {
    if (state === "uploading") {
      return (
        <>
          <ProgressBar
            accessibilityLabel={props.uploadingLabel ?? ""}
            progress={(props.percent ?? 0) / 100}
            testID={props.testID && `${props.testID}-progress`}
          />
          <Text.Caption tone="secondary" value={props.uploadingLabel ?? ""} />
        </>
      );
    }
    if (state === "failed") {
      return (
        <>
          <Text.Caption tone="expense" value={props.failedLabel ?? ""} />
          <View style={styles.footer}>
            <View style={styles.size}>
              <Touchable
                accessibilityLabel={props.retryLabel}
                accessibilityRole="button"
                onPress={props.onRetry}
                testID={
                  props.retryTestID ?? (props.testID && `${props.testID}-retry`)
                }
              >
                <Text.Caption tone="expense" value={props.retryLabel ?? ""} />
              </Touchable>
            </View>
            {props.onRemove ? (
              <IconButton
                accessibilityLabel={props.removeLabel ?? ""}
                name="close"
                onPress={props.onRemove}
                testID={
                  props.removeTestID ??
                  (props.testID && `${props.testID}-remove`)
                }
              />
            ) : null}
          </View>
        </>
      );
    }

    return (
      <View style={styles.footer}>
        <View style={styles.size}>
          <Text.Caption tone="secondary" value={props.sizeLabel} />
        </View>
        {props.onRemove ? (
          <IconButton
            accessibilityLabel={props.removeLabel ?? ""}
            name="close"
            onPress={props.onRemove}
            testID={
              props.removeTestID ?? (props.testID && `${props.testID}-remove`)
            }
          />
        ) : null}
      </View>
    );
  }

  const content = (
    <View style={styles.root}>
      {renderThumb()}
      <View style={styles.body}>
        <Text.Caption numberOfLines={1} value={props.name} />
        {renderFooter()}
      </View>
    </View>
  );

  if (state !== "done") {
    return <View testID={props.testID}>{content}</View>;
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      onLongPress={props.onLongPress}
      onPress={props.onPress}
      testID={props.testID}
    >
      {content}
    </Touchable>
  );
}

export default AttachmentTile;
