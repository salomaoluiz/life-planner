import { render } from "@tests";

import MentionInput, { MentionInputProps } from "../";

const members = [
  { id: "u-me", name: "Me" },
  { id: "u-ana", name: "Ana" },
  { id: "u-bia", name: "Bia" },
];

const defaultProps: MentionInputProps = {
  counterLabel: (count) => `${count} / 500`,
  formerLabel: "Former member",
  label: "Write",
  maxLength: 500,
  meId: "u-me",
  members,
  mentionLabel: "@ Mention",
  onChange: jest.fn(),
  placeholder: "Write…",
  testID: "mention",
  value: "",
};

function setup(props?: Partial<MentionInputProps>) {
  return render(<MentionInput {...defaultProps} {...props} />);
}

beforeEach(() => {
  jest.clearAllMocks();
});

export { defaultProps, setup };
