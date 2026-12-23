import { render } from "@tests";

import { WeightPicker } from "@components";

const LABELS = ["Very light", "Light", "Medium", "Heavy", "Very heavy"];

function setup(props: Partial<React.ComponentProps<typeof WeightPicker>> = {}) {
  const onChange = jest.fn();

  render(
    <WeightPicker
      accessibilityLabel="Task weight"
      labels={LABELS}
      layout="tiles"
      onChange={onChange}
      radioLabel={(weight) => `${weight} · ${LABELS[weight - 1]}`}
      testID="weight"
      value={4}
      {...props}
    />,
  );

  return { onChange };
}

export { LABELS, setup };
