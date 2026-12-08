import { render } from "@tests";

import { AttachmentTile } from "@components";

function setup(
  props: Partial<React.ComponentProps<typeof AttachmentTile>> = {},
) {
  const onPress = jest.fn();
  const onRemove = jest.fn();
  const onRetry = jest.fn();

  render(
    <AttachmentTile
      accessibilityLabel="Open Voucher, 180 KB"
      failedLabel="Upload failed"
      kind="pdf"
      name="Voucher"
      onPress={onPress}
      onRemove={onRemove}
      onRetry={onRetry}
      removeLabel="Delete Voucher"
      retryLabel="Try again"
      sizeLabel="180 KB"
      testID="tile"
      uploadingLabel="Uploading · 40%"
      {...props}
    />,
  );

  return { onPress, onRemove, onRetry };
}

export { setup };
