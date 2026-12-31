import { render, screen } from "@tests";

import { historyVm } from "../../mocks/history.mocks";
import HistoryHeader from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("HistoryHeader", () => {
  it("SHOULD render nothing WHEN there is no model", () => {
    render(<HistoryHeader vm={historyVm({ model: undefined })} />);

    expect(screen.queryByTestId("routines.history.back")).toBeNull();
  });
});
