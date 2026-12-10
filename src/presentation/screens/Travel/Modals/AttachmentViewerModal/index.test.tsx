import { fireEvent, render, screen } from "@tests";

import travelTestIds from "@screens/Travel/testIds";

import { bookingAttachmentFixture } from "../../mocks/fixtures";
import AttachmentViewerModal from "./";
import { AttachmentViewerVM, useAttachmentViewerViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.viewer;

function setup(overrides: Partial<AttachmentViewerVM> = {}) {
  const vm = {
    attachment: bookingAttachmentFixture({ extension: "jpg", name: "Receipt" }),
    canWrite: true,
    confirmingDelete: false,
    draft: "Receipt",
    errorKey: undefined,
    imageUrl: "http://api.test/file",
    index: 0,
    isDevice: false,
    isRemoving: false,
    isSaving: false,
    languageTag: "en-US",
    meta: { date: "Jan 10, 2027", name: "Ana", size: "184 KB" },
    onClose: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onDownload: jest.fn(),
    onDraft: jest.fn(),
    onNext: jest.fn(),
    onOpenPdf: jest.fn(),
    onPrev: jest.fn(),
    onRenameCancel: jest.fn(),
    onRenameRequest: jest.fn(),
    onRenameSave: jest.fn(),
    onShare: jest.fn(),
    onZoomIn: jest.fn(),
    onZoomOut: jest.fn(),
    renameFailed: false,
    renaming: false,
    total: 2,
    zoom: 1,
    ...overrides,
  };

  jest.mocked(useAttachmentViewerViewModel).mockReturnValue(vm as never);
  render(<AttachmentViewerModal />);

  return vm;
}

describe("AttachmentViewerModal (spec 152 FR 17)", () => {
  it("SHOULD show the name with the extension, the meta, the position AND the header actions", () => {
    const vm = setup();

    expect(screen.getByText("Receipt.jpg")).toBeTruthy();
    expect(screen.getByText(/travel\.viewer\.meta/)).toBeTruthy();
    expect(screen.getByText(/travel\.viewer\.position/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.rename));
    fireEvent.press(screen.getByTestId(ids.download));
    fireEvent.press(screen.getByTestId(ids.delete));
    fireEvent.press(screen.getByTestId(`${ids.viewer}-next`));
    fireEvent.press(screen.getByTestId(`${ids.viewer}-prev`));

    expect(vm.onRenameRequest).toHaveBeenCalled();
    expect(vm.onDownload).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
    expect(vm.onNext).toHaveBeenCalled();
    expect(vm.onPrev).toHaveBeenCalled();
  });

  it("SHOULD share on a device AND hide rename and delete without write access", () => {
    const vm = setup({ canWrite: false, isDevice: true });

    fireEvent.press(screen.getByTestId(ids.share));

    expect(vm.onShare).toHaveBeenCalled();
    expect(screen.queryByTestId(ids.rename)).toBeNull();
    expect(screen.queryByTestId(ids.delete)).toBeNull();
    expect(screen.queryByTestId(ids.download)).toBeNull();
  });

  it("SHOULD rename inline with the extension fixed", () => {
    const vm = setup({ renameFailed: true, renaming: true });

    fireEvent.changeText(screen.getByTestId(ids.nameField), "Ingresso");
    fireEvent.press(screen.getByTestId(ids.saveName));

    expect(vm.onDraft).toHaveBeenCalledWith("Ingresso");
    expect(vm.onRenameSave).toHaveBeenCalled();
    expect(screen.getByText(".jpg")).toBeTruthy();
    expect(screen.getByText("travel.viewer.error")).toBeTruthy();
  });

  it("SHOULD show the open button for a PDF AND a former member without a name", () => {
    const vm = setup({
      attachment: bookingAttachmentFixture({ extension: "pdf" }),
      meta: { date: "d", name: undefined, size: "1 KB" },
    });

    fireEvent.press(screen.getByText("travel.viewer.openPdf"));
    expect(vm.onOpenPdf).toHaveBeenCalled();
  });

  it("SHOULD show the error AND the loading state", () => {
    setup({ errorKey: "travel.viewer.error" });
    expect(screen.getByText("travel.viewer.error")).toBeTruthy();

    screen.unmount();
    setup({ attachment: undefined, meta: undefined });
    expect(screen.queryByText("Receipt.jpg")).toBeNull();
  });

  it("SHOULD confirm the delete", () => {
    const vm = setup({ confirmingDelete: true });

    fireEvent.press(screen.getByTestId(`${ids.confirmDelete}-confirm`));
    expect(vm.onDeleteConfirm).toHaveBeenCalled();
  });
});
