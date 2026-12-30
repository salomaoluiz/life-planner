import { render, screen } from "@tests";

import { historyVm } from "../../mocks/history.mocks";
import PeriodChips from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("PeriodChips", () => {
  it("SHOULD render nothing WHEN there is no model", () => {
    render(<PeriodChips vm={historyVm({ model: undefined })} />);

    expect(screen.queryByTestId("routines.history.periods")).toBeNull();
  });
});
