import { fireEvent, render, screen } from "@tests";

import useAttachmentOpener from "@screens/Travel/Detail/hooks/useAttachmentOpener";

import { bookingAttachmentFixture } from "../../../mocks/fixtures";
import AttachmentOpener from "./AttachmentOpener";

jest.mock("@screens/Travel/Detail/hooks/useAttachmentOpener");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(count: number, overrides = {}) {
  const vm = {
    failed: false,
    items: undefined,
    onClose: jest.fn(),
    onPick: jest.fn(),
    onPress: jest.fn(),
    ...overrides,
  };

  jest.mocked(useAttachmentOpener).mockReturnValue(vm as never);
  render(
    <AttachmentOpener
      bookingId="b-1"
      count={count}
      testID="open"
      tripId="t-1"
    />,
  );

  return vm;
}

it("SHOULD say Open attachment for one AND open it", () => {
  const vm = setup(1);

  fireEvent.press(screen.getByTestId("open"));

  expect(screen.getByText("travel.attachments.openAttachment")).toBeTruthy();
  expect(vm.onPress).toHaveBeenCalled();
});

it("SHOULD show the count for several AND list them by name", () => {
  const item = bookingAttachmentFixture();
  const vm = setup(3, { items: [item] });

  expect(
    screen.getByText(/travel\.attachments\.openAttachmentCount/),
  ).toBeTruthy();
  fireEvent.press(screen.getByText("Boarding pass.pdf"));

  expect(vm.onPick).toHaveBeenCalledWith(item);
});

it("SHOULD show the failure text", () => {
  setup(1, { failed: true });

  expect(screen.getByText("travel.viewer.error")).toBeTruthy();
});
