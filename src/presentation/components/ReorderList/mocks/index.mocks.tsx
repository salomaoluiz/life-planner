import { render } from "@tests";

import { ReorderList, Text } from "@components";

interface Person {
  id: string;
  name: string;
}

const people: Person[] = [
  { id: "a", name: "Ana" },
  { id: "b", name: "Beto" },
  { id: "c", name: "Cris" },
];

const defaultProps: React.ComponentProps<typeof ReorderList<Person>> = {
  getKey: (item) => item.id,
  items: people,
  itemTestID: (item) => `row-${item.id}`,
  labels: {
    down: (item) => `Move ${item.name} down`,
    drag: "Hold and drag",
    remove: (item) => `Remove ${item.name}`,
    up: (item) => `Move ${item.name} up`,
  },
  onChange: jest.fn(),
  onRemove: jest.fn(),
  renderItem: (item) => <Text.Body value={item.name} />,
  testID: "list",
};

function setup(props?: Partial<typeof defaultProps>) {
  return render(<ReorderList {...defaultProps} {...props} />);
}

beforeEach(() => {
  jest.clearAllMocks();
});

export { defaultProps, people, setup };
