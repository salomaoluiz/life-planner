import { Platform, Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { AttachmentDropZone } from "@components";

import { setup } from "./mocks/index.mocks";

const originalOS = Platform.OS;

afterEach(() => {
  Platform.OS = originalOS;
});

it("SHOULD show the invitation with a real button on the web", () => {
  Platform.OS = "web";
  const { onChoose } = setup();

  expect(screen.getByText("Drag the voucher here")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Choose files"));
  expect(onChoose).toHaveBeenCalledTimes(1);
});

it("SHOULD frame its children instead of the invitation WHEN there are files", () => {
  Platform.OS = "web";
  render(
    <AttachmentDropZone
      chooseLabel="Choose files"
      hint="h"
      onChoose={jest.fn()}
      onFiles={jest.fn()}
      title="t"
    >
      <Text>grid</Text>
    </AttachmentDropZone>,
  );

  expect(screen.getByText("grid")).toBeTruthy();
  expect(screen.queryByText("t")).toBeNull();
});

it("SHOULD render only its children on a device", () => {
  Platform.OS = "android";
  render(
    <AttachmentDropZone
      chooseLabel="c"
      hint="h"
      onChoose={jest.fn()}
      onFiles={jest.fn()}
      title="title"
    >
      <Text>grid</Text>
    </AttachmentDropZone>,
  );

  expect(screen.getByText("grid")).toBeTruthy();
  expect(screen.queryByText("title")).toBeNull();
});
