import { fireEvent, screen } from "@tests";

import { setup } from "./mocks/index.mocks";

it("SHOULD show the PDF badge, the name AND the size, and open on press", () => {
  const { onPress } = setup();

  expect(screen.getByText("PDF")).toBeTruthy();
  expect(screen.getByText("Voucher")).toBeTruthy();
  expect(screen.getByText("180 KB")).toBeTruthy();

  fireEvent.press(screen.getByLabelText("Open Voucher, 180 KB"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD remove WHEN the x is pressed AND hide the x without a handler", () => {
  const { onRemove } = setup();

  fireEvent.press(screen.getByLabelText("Delete Voucher"));
  expect(onRemove).toHaveBeenCalledTimes(1);

  screen.unmount();
  setup({ onRemove: undefined });
  expect(screen.queryByLabelText("Delete Voucher")).toBeNull();
});

it("SHOULD show an image thumbnail OR the image placeholder without a URL", () => {
  setup({ kind: "image", thumbUrl: "https://example.com/t.webp" });
  expect(screen.queryByText("PDF")).toBeNull();

  screen.unmount();
  setup({ kind: "image" });
  expect(screen.queryByText("PDF")).toBeNull();
});

it("SHOULD show the progress of an uploading tile AND not be pressable", () => {
  const { onPress } = setup({ percent: 40, state: "uploading" });

  expect(screen.getByTestId("tile-progress").props.accessibilityValue.now).toBe(
    40,
  );
  expect(screen.getByText("Uploading · 40%")).toBeTruthy();
  expect(screen.queryByLabelText("Open Voucher, 180 KB")).toBeNull();
  expect(onPress).not.toHaveBeenCalled();
});

it("SHOULD offer Try again on a failed tile", () => {
  const { onRetry } = setup({ state: "failed" });

  expect(screen.getByText("Upload failed")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Try again"));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD use the strip width on a phone", () => {
  setup({ layout: "strip" });
  expect(screen.getByLabelText("Open Voucher, 180 KB")).toBeTruthy();
});
