import { render } from "@tests";

import { AvatarStack } from "@components";

const defaultProps = {
  people: [{ name: "Ana" }, { name: "Bia" }],
  testID: "stack",
};

function setup(props?: Partial<React.ComponentProps<typeof AvatarStack>>) {
  render(<AvatarStack {...defaultProps} {...props} />);
}

export { defaultProps, setup };
