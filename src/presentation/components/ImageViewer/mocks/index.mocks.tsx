import { render } from "@tests";

import { ImageViewer, Text } from "@components";

const labels = {
  close: "Close",
  next: "Next",
  openPdf: "Open PDF",
  pdfHint: "PDFs open in the browser viewer, in a new tab.",
  prev: "Previous",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
};

function setup(props: Partial<React.ComponentProps<typeof ImageViewer>> = {}) {
  const handlers = {
    onClose: jest.fn(),
    onNext: jest.fn(),
    onOpenPdf: jest.fn(),
    onPrev: jest.fn(),
    onZoomIn: jest.fn(),
    onZoomOut: jest.fn(),
  };

  render(
    <ImageViewer
      kind="image"
      labels={labels}
      meta="1 MB · uploaded by Ana"
      position="1 of 2"
      testID="viewer"
      title={<Text.BodyStrong value="Recibo" />}
      uri="https://example.com/a.jpg"
      zoom={1}
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

export { setup };
