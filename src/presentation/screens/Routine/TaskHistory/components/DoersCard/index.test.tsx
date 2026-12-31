import { render, screen } from "@tests";

import { historyFixture, historyVm } from "../../mocks/history.mocks";
import DoersCard from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("DoersCard", () => {
  it("SHOULD render nothing WHEN the list of doers is empty", () => {
    const stats = historyFixture().stats!;

    render(
      <DoersCard vm={historyVm({}, { stats: { ...stats, doers: [] } })} />,
    );

    expect(screen.queryByTestId("routines.history.doers")).toBeNull();
  });
});
