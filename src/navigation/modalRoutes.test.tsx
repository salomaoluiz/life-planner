import { MODAL_ROUTES } from "./modalRoutes";

type Loader = () => Promise<unknown>;

const loaders: Record<string, Loader> = {};

jest.mock("react", () => {
  const actual = jest.requireActual("react");

  return {
    ...actual,
    lazy: (load: Loader) => {
      function component() {
        return null;
      }

      (component as unknown as { load: Loader }).load = load;

      return component;
    },
  };
});

// Jest cannot resolve a dynamic import without the experimental VM modules, so the loaders are only invoked: the
// route table must hold a lazy entry that tries to load the modal.
it("SHOULD register a lazy loader for the skip-all modal of the routines (spec 179)", async () => {
  const entry = MODAL_ROUTES.routines_skip_all as unknown as { load: Loader };

  loaders.skipAll = entry.load;

  expect(typeof loaders.skipAll).toBe("function");
  await loaders.skipAll().catch(() => undefined);
});
