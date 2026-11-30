import { act, render, screen } from "@tests";

import InlineScanner from "./InlineScanner";

const scanner: { onError?: (reason: "denied" | "unavailable") => void } = {};

jest.mock("@infrastructure/barcodeScanner", () => ({
  BarcodeScannerView: (props: {
    onError: (reason: "denied" | "unavailable") => void;
  }) => {
    scanner.onError = props.onError;

    return "BarcodeScannerView";
  },
  useScannerPermission: () => ({ request: jest.fn(), status: "granted" }),
  vibrateOnScan: jest.fn(),
}));

function setup() {
  render(<InlineScanner onClose={jest.fn()} onScanned={jest.fn()} />);
}

it("SHOULD show why there is no camera WHEN the user refuses it", () => {
  setup();

  act(() => scanner.onError?.("denied"));

  expect(screen.getByText("stock.barcode.permissionDenied")).toBeTruthy();
});

it("SHOULD show the unavailable message WHEN the decoder cannot load", () => {
  setup();

  act(() => scanner.onError?.("unavailable"));

  expect(screen.getByText("stock.barcode.cameraUnavailable")).toBeTruthy();
});
