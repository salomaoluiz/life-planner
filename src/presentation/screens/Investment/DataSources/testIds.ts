// Spec 132: `investment.dataSources.<element>`.
const dataSourcesTestIds = {
  banner: "investment.dataSources.banner",
  card: (provider: string) => `investment.dataSources.card-${provider}`,
  chain: (key: string) => `investment.dataSources.chain-${key}`,
  error: "investment.dataSources.error",
  errorRetry: "investment.dataSources.error-retry",
  month: "investment.dataSources.month",
  screen: "investment.dataSources.screen",
  status: (provider: string) => `investment.dataSources.status-${provider}`,
  test: (provider: string) => `investment.dataSources.test-${provider}`,
  testResult: (provider: string) =>
    `investment.dataSources.test-result-${provider}`,
  usage: (provider: string) => `investment.dataSources.usage-${provider}`,
  usageBar: (provider: string) =>
    `investment.dataSources.usage-bar-${provider}`,
  whereFrom: "investment.dataSources.where-from",
};

export default dataSourcesTestIds;
