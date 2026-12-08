import { fireEvent, screen } from "@tests";

import { setup } from "./mocks/index.mocks";

it("SHOULD show the title, the meta, the position AND the zoom percent", () => {
  setup({ zoom: 1.5 });

  expect(screen.getByText("Recibo")).toBeTruthy();
  expect(screen.getByText("1 MB · uploaded by Ana")).toBeTruthy();
  expect(screen.getByText("1 of 2")).toBeTruthy();
  expect(screen.getByText("150%")).toBeTruthy();
});

it("SHOULD clamp the zoom between 50% and 300%", () => {
  setup({ zoom: 9 });
  expect(screen.getByText("300%")).toBeTruthy();

  screen.unmount();
  setup({ zoom: 0.1 });
  expect(screen.getByText("50%")).toBeTruthy();
});

it("SHOULD call the handlers of the arrows, the zoom and the close button", () => {
  const handlers = setup();

  fireEvent.press(screen.getByLabelText("Previous"));
  fireEvent.press(screen.getByLabelText("Next"));
  fireEvent.press(screen.getByLabelText("Zoom in"));
  fireEvent.press(screen.getByLabelText("Zoom out"));
  fireEvent.press(screen.getByLabelText("Close"));

  expect(handlers.onPrev).toHaveBeenCalledTimes(1);
  expect(handlers.onNext).toHaveBeenCalledTimes(1);
  expect(handlers.onZoomIn).toHaveBeenCalledTimes(1);
  expect(handlers.onZoomOut).toHaveBeenCalledTimes(1);
  expect(handlers.onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD hide an arrow without a handler", () => {
  setup({ onNext: undefined, onPrev: undefined });

  expect(screen.queryByLabelText("Previous")).toBeNull();
  expect(screen.queryByLabelText("Next")).toBeNull();
});

it("SHOULD show the hint and the open button for a PDF instead of the image", () => {
  const handlers = setup({ kind: "pdf" });

  expect(
    screen.getByText("PDFs open in the browser viewer, in a new tab."),
  ).toBeTruthy();
  expect(screen.queryByTestId("viewer-image")).toBeNull();

  fireEvent.press(screen.getByText("Open PDF"));
  expect(handlers.onOpenPdf).toHaveBeenCalledTimes(1);
});
