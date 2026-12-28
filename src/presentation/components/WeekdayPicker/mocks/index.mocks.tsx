import { render } from "@tests";

import { WeekdayPicker } from "@components";

const defaultProps = {
  onChange: jest.fn(),
  options: [
    { accessibilityLabel: "Monday", label: "M", value: 1 },
    { accessibilityLabel: "Tuesday", label: "T", value: 2 },
    { accessibilityLabel: "Wednesday", label: "W", value: 3 },
  ],
  testID: "days",
  value: [1, 3],
};

function setup(props?: Partial<React.ComponentProps<typeof WeekdayPicker>>) {
  render(<WeekdayPicker {...defaultProps} {...props} />);
}

beforeEach(() => {
  jest.clearAllMocks();
});

export { defaultProps, setup };
