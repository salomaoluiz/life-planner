import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ConfirmDialog,
  ErrorState,
  IconButton,
  ImageViewer,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { AttachmentViewerVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.viewer;

// Spec 152 FR 17 ("Web · Visualizador de imagem", "Celular · Visualizador"): the name (renamed inline with the fixed
// extension), "{{n}} of {{total}}", the meta, Rename, Download (web) or Share (device) and Delete in the header.
function Wide({ vm }: AdaptiveViewProps<AttachmentViewerVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const item = vm.attachment;
  const labels = {
    close: t("travel.viewer.close"),
    next: t("travel.viewer.next"),
    openPdf: t("travel.viewer.openPdf"),
    pdfHint: t("travel.viewer.pdfHint"),
    prev: t("travel.viewer.prev"),
    zoomIn: t("travel.viewer.zoomIn"),
    zoomOut: t("travel.viewer.zoomOut"),
  };

  function renderTitle() {
    if (!item) {
      return <Text.BodyStrong value="" />;
    }
    if (vm.renaming) {
      return (
        <View style={styles.rename}>
          <View style={styles.renameField}>
            <TextField
              error={vm.renameFailed ? t("travel.viewer.error") : undefined}
              label={t("travel.viewer.nameLabel")}
              onChangeText={vm.onDraft}
              testID={ids.nameField}
              value={vm.draft}
            />
          </View>
          <Text.Caption tone="secondary" value={`.${item.extension}`} />
          <Button.Primary
            label={t("travel.viewer.saveName")}
            loading={vm.isSaving}
            onPress={vm.onRenameSave}
            testID={ids.saveName}
          />
          <Button.Ghost
            label={t("common.actions.cancel")}
            onPress={vm.onRenameCancel}
          />
        </View>
      );
    }

    return <Text.BodyStrong value={`${item.name}.${item.extension}`} />;
  }

  function renderActions() {
    if (!item) {
      return null;
    }

    return (
      <View style={styles.actions}>
        {vm.canWrite ? (
          <IconButton
            accessibilityLabel={t("travel.viewer.rename")}
            name="pencil-outline"
            onPress={vm.onRenameRequest}
            testID={ids.rename}
          />
        ) : null}
        {vm.isDevice ? (
          <IconButton
            accessibilityLabel={t("travel.viewer.share")}
            name="share-variant-outline"
            onPress={vm.onShare}
            testID={ids.share}
          />
        ) : (
          <IconButton
            accessibilityLabel={t("travel.viewer.download")}
            name="download-outline"
            onPress={vm.onDownload}
            testID={ids.download}
          />
        )}
        {vm.canWrite ? (
          <IconButton
            accessibilityLabel={t("travel.viewer.delete")}
            name="trash-can-outline"
            onPress={vm.onDeleteRequest}
            testID={ids.delete}
          />
        ) : null}
      </View>
    );
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onClose}
          retryLabel={t("travel.viewer.close")}
        />
      );
    }
    if (!item || !vm.meta) {
      return <Skeleton.Card />;
    }

    return (
      <ImageViewer
        actions={renderActions()}
        kind={item.extension === "pdf" ? "pdf" : "image"}
        labels={labels}
        meta={t("travel.viewer.meta", {
          date: vm.meta.date,
          name: vm.meta.name ?? t("travel.viewer.formerMember"),
          size: vm.meta.size,
        })}
        onClose={vm.onClose}
        onNext={vm.onNext}
        onOpenPdf={vm.onOpenPdf}
        onPrev={vm.onPrev}
        onZoomIn={vm.onZoomIn}
        onZoomOut={vm.onZoomOut}
        position={t("travel.viewer.position", {
          n: vm.index + 1,
          total: vm.total,
        })}
        testID={ids.viewer}
        title={renderTitle()}
        uri={vm.imageUrl}
        zoom={vm.zoom}
      />
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onClose}
        presentation="inline"
        size="fluid"
        testID={ids.sheet}
        title={t("travel.attachments.title")}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("travel.attachments.keep")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.attachments.delete")}
        loading={vm.isRemoving}
        message={t("travel.attachments.deleteBody")}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.confirmDelete}
        title={t("travel.attachments.deleteTitle", {
          name: item?.name ?? "",
        })}
        visible={vm.confirmingDelete}
      />
    </>
  );
}

export default Wide;
