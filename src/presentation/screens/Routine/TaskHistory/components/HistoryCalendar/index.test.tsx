import { render, screen } from "@tests";

import { historyVm } from "../../mocks/history.mocks";
import HistoryCalendar from "./index";

jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("HistoryCalendar", () => {
  it("SHOULD render nothing WHEN there is no model", () => {
    render(
      <HistoryCalendar selected={null} vm={historyVm({ model: undefined })} />,
    );

    expect(screen.queryByTestId("routines.history.calendar")).toBeNull();
  });
});
