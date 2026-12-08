import { Platform } from "react-native";

import { fireEvent, render, screen } from "@tests";

import travelTestIds from "@screens/Travel/testIds";

import {
  attachmentsVmFixture,
  bookingAttachmentFixture,
} from "../../../../mocks/fixtures";
import AttachmentsBlock from "./";

jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.attachments;
const originalOS = Platform.OS;

function setup(overrides = {}) {
  const vm = attachmentsVmFixture(overrides);

  render(<AttachmentsBlock vm={vm} />);

  return vm;
}

afterEach(() => {
  Platform.OS = originalOS;
});

describe("AttachmentsBlock (spec 152 FR 21-22)", () => {
  it("SHOULD show the drop zone WHEN empty on the web AND attach through it", () => {
    Platform.OS = "web";
    const vm = setup();

    expect(screen.getByText("travel.attachments.dropTitle")).toBeTruthy();
    fireEvent.press(screen.getByTestId(`${ids.dropZone}-choose`));
    fireEvent.press(screen.getByTestId(ids.add));

    expect(vm.onAdd).toHaveBeenCalledTimes(2);
  });

  it("SHOULD show the empty text on a device AND hide the attach button without write access", () => {
    Platform.OS = "android";
    setup({ canWrite: false, isPhone: true });

    expect(screen.getByTestId(ids.empty)).toBeTruthy();
    expect(screen.queryByTestId(ids.add)).toBeNull();
  });

  it("SHOULD list the tiles, open one AND ask to delete it on the web", () => {
    Platform.OS = "web";
    const item = bookingAttachmentFixture();
    const vm = setup({ attachments: [item] });

    fireEvent.press(screen.getByTestId(ids.tile(0)));
    fireEvent.press(screen.getByTestId(ids.tileRemove(0)));

    expect(vm.onOpen).toHaveBeenCalledWith(item);
    expect(vm.onDeleteRequest).toHaveBeenCalledWith(item);
    expect(screen.getByText("travel.attachments.gridHint")).toBeTruthy();
  });

  it("SHOULD show the strip, the hint AND open the menu on a long press on a phone", () => {
    Platform.OS = "android";
    const item = bookingAttachmentFixture();
    const vm = setup({ attachments: [item], isPhone: true });

    fireEvent(screen.getByTestId(ids.tile(0)), "longPress");

    expect(vm.onMenu).toHaveBeenCalledWith(item);
    expect(screen.getByText("travel.attachments.mobileHint")).toBeTruthy();
    expect(screen.queryByTestId(ids.tileRemove(0))).toBeNull();
  });

  it("SHOULD show the uploading AND the failed tiles with Try again", () => {
    Platform.OS = "web";
    const file = { name: "a.pdf", size: 1, type: "application/pdf", uri: "u" };
    const vm = setup({
      uploads: [
        { file, id: "u1", name: "Uploading", percent: 40, state: "uploading" },
        {
          errorKey: "travel.attachments.error.quota",
          errorParams: { limit: "1 GB", used: "1 GB" },
          file,
          id: "u2",
          name: "Failed",
          percent: 0,
          state: "failed",
        },
      ],
    });

    fireEvent.press(screen.getByTestId(ids.tileRetry(1)));
    fireEvent.press(screen.getByTestId(ids.tileRemove(1)));

    expect(vm.onRetry).toHaveBeenCalledWith("u2");
    expect(vm.onDismissUpload).toHaveBeenCalledWith("u2");
    expect(screen.getByText(/travel\.attachments\.error\.quota/)).toBeTruthy();
  });

  it("SHOULD show the counts, the limit, the quota warning, the notices AND the camera help", () => {
    const vm = setup({
      cameraDenied: true,
      canAttach: false,
      limitReached: true,
      notices: [{ key: "travel.attachments.error.type", params: {} }],
      quotaWarn: { limitBytes: 1000, usedBytes: 900, warn: true },
    });

    expect(screen.getByTestId(ids.quotaWarning)).toBeTruthy();
    expect(screen.getByText(/travel\.attachments\.limitReached/)).toBeTruthy();
    expect(screen.getByText("travel.attachments.cameraDenied")).toBeTruthy();
    expect(screen.getByText(/travel\.attachments\.error\.type/)).toBeTruthy();

    fireEvent.press(screen.getByText("travel.attachments.openSettings"));
    expect(vm.onOpenSettings).toHaveBeenCalled();
  });

  it("SHOW the load failure text", () => {
    setup({ errorKey: "travel.attachments.loadError" });

    expect(screen.getByText("travel.attachments.loadError")).toBeTruthy();
  });

  it("SHOULD offer camera, gallery AND file in the sheet", () => {
    const vm = setup({ isPhone: true, sheetOpen: true });

    fireEvent.press(screen.getByTestId(travelTestIds.attachSheet.camera));
    fireEvent.press(screen.getByTestId(travelTestIds.attachSheet.gallery));
    fireEvent.press(screen.getByTestId(travelTestIds.attachSheet.file));

    expect(vm.onCamera).toHaveBeenCalled();
    expect(vm.onGallery).toHaveBeenCalled();
    expect(vm.onFile).toHaveBeenCalled();
  });

  it("SHOULD offer rename, move AND delete in the menu", () => {
    const item = bookingAttachmentFixture();
    const vm = setup({ menuFor: item });

    fireEvent.press(screen.getByText("travel.attachments.rename"));
    fireEvent.press(screen.getByText("travel.attachments.moveLeft"));
    fireEvent.press(screen.getByText("travel.attachments.moveRight"));
    fireEvent.press(screen.getAllByText("travel.attachments.delete")[0]);

    expect(vm.onRename).toHaveBeenCalledWith(item);
    expect(vm.onMoveLeft).toHaveBeenCalledWith(item);
    expect(vm.onMoveRight).toHaveBeenCalledWith(item);
    expect(vm.onDeleteRequest).toHaveBeenCalledWith(item);
  });

  it("SHOULD confirm the delete with the name", () => {
    const vm = setup({ confirming: bookingAttachmentFixture() });

    fireEvent.press(screen.getByTestId(`${ids.confirmDelete}-confirm`));
    expect(vm.onConfirmDelete).toHaveBeenCalled();
  });
});
