const integrationsTestIds = {
  back: "config.integrations.back",
  create: "config.integrations.create",
  empty: "integrations.empty",
  error: "integrations.error",
  footnote: "integrations.footnote",
  loading: "integrations.loading",
  noAccess: (id: string) => `integrations.token.${id}.no-access`,
  prefix: (id: string) => `integrations.token.${id}.prefix`,
  revoke: (id: string) => `config.integrations.token.${id}.revoke`,
  revokeDialog: "config.integrations.revoke-dialog",
  screen: "integrations.screen",
  skeleton: "integrations.skeleton",
  state: (id: string) => `integrations.token.${id}.state`,
  toast: "integrations.toast",
  token: (id: string) => `integrations.token.${id}`,
} as const;

export default integrationsTestIds;
