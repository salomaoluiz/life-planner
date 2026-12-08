import { render } from "@tests";

import { AttachmentDropZone } from "@components";

function setup(
  props: Partial<React.ComponentProps<typeof AttachmentDropZone>> = {},
) {
  const onChoose = jest.fn();
  const onFiles = jest.fn();

  render(
    <AttachmentDropZone
      chooseLabel="Choose files"
      hint="or choose files · PDF, JPG"
      onChoose={onChoose}
      onFiles={onFiles}
      testID="zone"
      title="Drag the voucher here"
      {...props}
    />,
  );

  return { onChoose, onFiles };
}

export { setup };
