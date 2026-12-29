import { render } from "@tests";

import { MarkerBar } from "@components";

function setup(props: Partial<React.ComponentProps<typeof MarkerBar>> = {}) {
  render(
    <MarkerBar
      fillRatio={0.5}
      label="21 points, average 11.3"
      testID="bar"
      {...props}
    />,
  );
}

export { setup };
