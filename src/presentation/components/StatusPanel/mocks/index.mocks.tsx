import { render } from "@tests";

import { StatusPanel } from "@components";

function setup(props: Partial<React.ComponentProps<typeof StatusPanel>> = {}) {
  render(
    <StatusPanel
      testID="panel"
      text="16 pts between A and B."
      textTestID="panel-text"
      title="Uneven split this week"
      tone="warning"
      {...props}
    />,
  );
}

export { setup };
