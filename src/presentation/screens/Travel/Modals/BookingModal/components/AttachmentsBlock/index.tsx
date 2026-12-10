import { ScrollView, View } from "react-native";

import {
  AttachmentDropZone,
  AttachmentTile,
  BottomSheet,
  Button,
  Callout,
  ConfirmDialog,
  Text,
} from "@components";
import { BookingAttachment } from "@domain/entities/travel/TripAttachmentEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { AttachmentsVM } from "@screens/Travel/hooks/useBookingAttachments";
import { formatBytes } from "@screens/Travel/models/attachmentFiles";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.attachments;

interface Props {
  vm: AttachmentsVM;
}

// Spec 152 FR 21-22 ("Web · Reserva com anexos", "Celular · Reserva com anexos"): "Attachments · n of max" with
// "+ Attach"; web: a drop zone (empty) or a 3-column grid of tiles; phone: a strip of 104 px tiles and the attach sheet.
// Without write access only open remains.
function AttachmentsBlock({ vm }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const size = formatBytes(vm.limits?.maxBytes ?? 0, vm.languageTag);
  const empty = vm.attachments.length === 0 && vm.uploads.length === 0;

  function tileLabel(item: BookingAttachment) {
    return t("travel.attachments.open", {
      name: item.name,
      size: formatBytes(item.sizeBytes, vm.languageTag),
    });
  }

  function renderTiles() {
    const tiles = [
      ...vm.attachments.map((item, index) => (
        <View key={item.id} style={vm.isPhone ? undefined : styles.cell}>
          <AttachmentTile
            accessibilityLabel={tileLabel(item)}
            kind={item.extension === "pdf" ? "pdf" : "image"}
            layout={vm.isPhone ? "strip" : "grid"}
            name={item.name}
            onLongPress={vm.canWrite ? () => vm.onMenu(item) : undefined}
            onPress={() => vm.onOpen(item)}
            onRemove={
              vm.canWrite && !vm.isPhone
                ? () => vm.onDeleteRequest(item)
                : undefined
            }
            removeLabel={t("travel.attachments.remove", { name: item.name })}
            removeTestID={ids.tileRemove(index)}
            sizeLabel={formatBytes(item.sizeBytes, vm.languageTag)}
            testID={ids.tile(index)}
            thumbUrl={item.thumbUrl}
          />
        </View>
      )),
      ...vm.uploads.map((upload, position) => {
        const index = vm.attachments.length + position;

        return (
          <View key={upload.id} style={vm.isPhone ? undefined : styles.cell}>
            <AttachmentTile
              accessibilityLabel={upload.name}
              failedLabel={t("travel.attachments.failed")}
              kind={upload.file.type === "application/pdf" ? "pdf" : "image"}
              layout={vm.isPhone ? "strip" : "grid"}
              name={upload.name}
              onRemove={() => vm.onDismissUpload(upload.id)}
              onRetry={() => vm.onRetry(upload.id)}
              percent={upload.percent}
              removeLabel={t("travel.attachments.remove", {
                name: upload.name,
              })}
              removeTestID={ids.tileRemove(index)}
              retryLabel={t("travel.attachments.retry")}
              retryTestID={ids.tileRetry(index)}
              sizeLabel=""
              state={upload.state === "failed" ? "failed" : "uploading"}
              testID={ids.tile(index)}
              thumbUrl={
                upload.file.type.startsWith("image/")
                  ? upload.file.uri
                  : undefined
              }
              uploadingLabel={t("travel.attachments.uploading", {
                percent: upload.percent,
              })}
            />
          </View>
        );
      }),
    ];

    if (vm.isPhone) {
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.strip}>{tiles}</View>
        </ScrollView>
      );
    }

    return <View style={styles.grid}>{tiles}</View>;
  }

  function renderBody() {
    if (vm.errorKey) {
      return <Text.Caption tone="expense" value={t(vm.errorKey)} />;
    }
    if (empty) {
      return vm.canWrite && !vm.isPhone ? (
        <AttachmentDropZone
          chooseLabel={t("travel.attachments.chooseFiles")}
          disabled={!vm.canAttach}
          hint={t("travel.attachments.dropHint", { size })}
          onChoose={vm.onAdd}
          onFiles={vm.onDropFiles}
          testID={ids.dropZone}
          title={t("travel.attachments.dropTitle")}
        />
      ) : (
        <Text.Caption
          testID={ids.empty}
          tone="secondary"
          value={t("travel.attachments.empty")}
        />
      );
    }

    return (
      <>
        {vm.canWrite && !vm.isPhone ? (
          <AttachmentDropZone
            chooseLabel={t("travel.attachments.chooseFiles")}
            hint=""
            onChoose={vm.onAdd}
            onFiles={vm.onDropFiles}
            title=""
          >
            {renderTiles()}
          </AttachmentDropZone>
        ) : (
          renderTiles()
        )}
        <Text.Caption
          tone="secondary"
          value={t(
            vm.isPhone
              ? "travel.attachments.mobileHint"
              : "travel.attachments.gridHint",
          )}
        />
      </>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Text.BodyStrong
            value={`${t("travel.attachments.title")} · ${t(
              "travel.attachments.count",
              {
                count: vm.attachments.length,
                max: vm.maxCount,
              },
            )}`}
          />
        </View>
        {vm.canWrite ? (
          <Button.Secondary
            disabled={!vm.canAttach}
            label={`+ ${t("travel.attachments.add")}`}
            onPress={vm.onAdd}
            testID={ids.add}
          />
        ) : null}
      </View>
      {vm.limitReached && vm.canWrite ? (
        <Text.Caption
          tone="warning"
          value={t("travel.attachments.limitReached", { max: vm.maxCount })}
        />
      ) : null}
      {vm.quotaWarn ? (
        <Callout testID={ids.quotaWarning} tone="warning">
          <Text.Caption
            value={t("travel.attachments.quotaWarn", {
              limit: formatBytes(vm.quotaWarn.limitBytes, vm.languageTag),
              used: formatBytes(vm.quotaWarn.usedBytes, vm.languageTag),
            })}
          />
        </Callout>
      ) : null}
      {vm.notices.map((notice, index) => (
        <Callout key={`${notice.key}-${index}`} role="alert" tone="warning">
          <Text.Caption
            value={t(notice.key as TranslationKeys, notice.params)}
          />
          <Button.Ghost
            inline
            label={t("common.actions.close")}
            onPress={() => vm.onDismissNotice(index)}
          />
        </Callout>
      ))}
      {vm.cameraDenied ? (
        <Callout role="alert" tone="warning">
          <Text.Caption value={t("travel.attachments.cameraDenied")} />
          <Button.Secondary
            label={t("travel.attachments.openSettings")}
            onPress={vm.onOpenSettings}
          />
        </Callout>
      ) : null}
      {renderBody()}
      {vm.uploads.some((upload) => upload.state === "failed")
        ? vm.uploads
            .filter((upload) => upload.errorKey)
            .map((upload) => (
              <Text.Caption
                key={upload.id}
                tone="expense"
                value={t(
                  (upload.errorKey ??
                    "travel.attachments.error.generic") as TranslationKeys,
                  upload.errorParams,
                )}
              />
            ))
        : null}
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onSheetClose}
        testID={travelTestIds.attachSheet.sheet}
        title={t("travel.attachments.sheetTitle")}
        visible={vm.sheetOpen}
      >
        <View style={styles.sheetActions}>
          <Button.Secondary
            label={t("travel.attachments.camera")}
            onPress={vm.onCamera}
            testID={travelTestIds.attachSheet.camera}
          />
          <Button.Secondary
            label={t("travel.attachments.gallery")}
            onPress={vm.onGallery}
            testID={travelTestIds.attachSheet.gallery}
          />
          <Button.Secondary
            label={t("travel.attachments.file")}
            onPress={vm.onFile}
            testID={travelTestIds.attachSheet.file}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.attachments.sheetHint", { size })}
          />
          <Button.Ghost
            label={t("travel.attachments.cancel")}
            onPress={vm.onSheetClose}
          />
        </View>
      </BottomSheet>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        onClose={vm.onMenuClose}
        title={vm.menuFor?.name ?? t("travel.attachments.menuTitle")}
        visible={!!vm.menuFor}
      >
        {vm.menuFor ? (
          <View style={styles.sheetActions}>
            <Button.Secondary
              label={t("travel.attachments.rename")}
              onPress={() => vm.menuFor && vm.onRename(vm.menuFor)}
            />
            <Button.Secondary
              label={t("travel.attachments.moveLeft")}
              onPress={() => vm.menuFor && vm.onMoveLeft(vm.menuFor)}
            />
            <Button.Secondary
              label={t("travel.attachments.moveRight")}
              onPress={() => vm.menuFor && vm.onMoveRight(vm.menuFor)}
            />
            <Button.Destructive
              label={t("travel.attachments.delete")}
              onPress={() => vm.menuFor && vm.onDeleteRequest(vm.menuFor)}
            />
          </View>
        ) : null}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("travel.attachments.keep")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.attachments.delete")}
        loading={vm.isRemoving}
        message={t("travel.attachments.deleteBody")}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onConfirmDelete}
        testID={ids.confirmDelete}
        title={t("travel.attachments.deleteTitle", {
          name: vm.confirming?.name ?? "",
        })}
        visible={!!vm.confirming}
      />
    </View>
  );
}

export default AttachmentsBlock;
