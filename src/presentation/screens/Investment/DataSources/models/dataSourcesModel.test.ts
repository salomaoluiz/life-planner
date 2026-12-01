import { InvestmentDataSources } from "@domain/entities/investment/InvestmentEntities";

import { provider, sources } from "../mocks/index.mocks";
import {
  bannerOf,
  chainKey,
  formatShortDay,
  monthTitle,
  shareMark,
  statusTone,
  usageProgress,
  usageTone,
  whenText,
} from "./dataSourcesModel";

function name(value: string): string {
  return value.toLowerCase();
}

describe("statusTone", () => {
  it("SHOULD map every status to a tone", () => {
    expect(statusTone("ACTIVE")).toBe("income");
    expect(statusTone("STANDBY")).toBe("neutral");
    expect(statusTone("DISABLED")).toBe("neutral");
    expect(statusTone("RESERVED")).toBe("warning");
    expect(statusTone("EXHAUSTED")).toBe("expense");
    expect(statusTone("FAILING")).toBe("expense");
  });
});

describe("usage", () => {
  it("SHOULD give a progress only to a provider with a limit AND cap it at 1", () => {
    expect(usageProgress(provider())).toBeNull();
    expect(usageProgress(provider({ calls: 870, limit: 1000 }))).toBe(0.87);
    expect(usageProgress(provider({ calls: 2000, limit: 1000 }))).toBe(1);
    expect(usageProgress(provider({ calls: 5, limit: 0 }))).toBeNull();
  });

  it("SHOULD paint the bar as an expense from the share mark on AND place the mark", () => {
    expect(usageTone(provider({ status: "RESERVED" }))).toBe("expense");
    expect(usageTone(provider({ status: "EXHAUSTED" }))).toBe("expense");
    expect(usageTone(provider({ status: "ACTIVE" }))).toBe("accent");
    expect(shareMark(provider({ jobSharePercent: 85 }))).toBe(0.85);
    expect(shareMark(provider())).toBeNull();
  });
});

describe("bannerOf", () => {
  function withStatus(
    status: "ACTIVE" | "EXHAUSTED" | "FAILING" | "RESERVED",
    extra = {},
  ) {
    return {
      ...sources,
      providers: [
        provider({ calls: 870, limit: 1000, provider: "BRAPI", status }),
        provider({ provider: "YAHOO", ...extra }),
      ],
    } as InvestmentDataSources;
  }

  it("SHOULD warn about brapi reserved with the percent AND the renewal day", () => {
    expect(bannerOf(withStatus("RESERVED"), "en-US", name)).toEqual({
      key: "reserved",
      params: { date: "12/01", percent: "87" },
    });
  });

  it("SHOULD warn about brapi exhausted", () => {
    expect(bannerOf(withStatus("EXHAUSTED"), "pt-BR", name)).toEqual({
      key: "exhausted",
      params: { date: "01/12" },
    });
  });

  it("SHOULD warn about a failing provider WHEN brapi is fine, AND stay quiet otherwise", () => {
    expect(
      bannerOf(withStatus("ACTIVE", { status: "FAILING" }), "en-US", name),
    ).toEqual({ key: "failing", params: { provider: "yahoo" } });
    expect(bannerOf(withStatus("ACTIVE"), "en-US", name)).toBeNull();
  });

  it("SHOULD read 0% WHEN brapi has no limit data", () => {
    const data = {
      ...sources,
      providers: [
        provider({
          calls: 5,
          limit: null,
          provider: "BRAPI",
          status: "RESERVED",
        }),
      ],
    } as InvestmentDataSources;

    expect(bannerOf(data, "en-US", name)?.params.percent).toBe("0");
  });
});

describe("dates", () => {
  it("SHOULD format the renewal day AND the month", () => {
    expect(formatShortDay("2026-12-01", "pt-BR")).toBe("01/12");
    expect(formatShortDay("2026-12-01", "en-US")).toBe("12/01");
    expect(monthTitle("2026-11", "en-US")).toBe("November 2026");
  });

  it("SHOULD show the time of today AND the day with the time for another day", () => {
    const now = new Date(2026, 10, 30, 18, 0);

    expect(whenText(null, now, "en-US")).toBeNull();
    expect(
      whenText(new Date(2026, 10, 30, 11, 2).toISOString(), now, "en-US"),
    ).toBe("11:02");
    expect(
      whenText(new Date(2026, 10, 27, 19, 0).toISOString(), now, "en-US"),
    ).toBe("11/27, 19:00");
  });

  it("SHOULD key the chain row by kind and market", () => {
    expect(chainKey(sources.kinds[0])).toBe(
      "investment.dataSources.chain.QUOTE_INTRADAY_B3",
    );
  });
});
