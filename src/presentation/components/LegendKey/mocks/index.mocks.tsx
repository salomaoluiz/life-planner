import { render } from "@tests";

import { LegendKey } from "@components";

function setup(props: Partial<React.ComponentProps<typeof LegendKey>> = {}) {
  render(<LegendKey kind="planned" label="Planned" testID="key" {...props} />);
}

export { setup };
