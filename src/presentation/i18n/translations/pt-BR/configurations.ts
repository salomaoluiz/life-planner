const configurations = {
  configs: {
    language: {
      title: "Idioma",
    },
    theme: {
      dark: "Escuro",
      light: "Claro",
      system: "Sistema",
      title: "Tema",
    },
  },
  deleteAccount: {
    button: "Excluir conta",
    cancel: "Cancelar",
    close: "Fechar",
    confirmMessage:
      "Seu perfil, contas, categorias, transações e itens de estoque serão excluídos permanentemente. Essa ação não pode ser desfeita.",
    confirmOwnedFamilies:
      "As famílias das quais você é dono também serão excluídas para todos os membros, junto com seus registros compartilhados: {{families}}.",
    confirmTitle: "Excluir sua conta?",
    continue: "Continuar",
    emailLabel: "E-mail",
    emailMessage:
      "Essa ação é permanente e não pode ser desfeita. Digite {{email}} para confirmar.",
    emailMismatch: "O e-mail não corresponde à sua conta",
    emailTitle: "Confirme com seu e-mail",
    genericError: "Não foi possível excluir sua conta. Tente novamente.",
    submit: "Excluir minha conta",
  },
  integrations: {
    back: "Configurações",
    cancel: "Cancelar",
    close: "Fechar",
    copied: "Copiado",
    copy: "Copiar",
    copyToken: "Copiar token",
    count_one: "{{count}} token",
    count_other: "{{count}} tokens",
    create: "Criar token",
    created: "Copie o token agora. Ele não aparece de novo.",
    createdTitle: "Token criado",
    defaultDestination: "Conta ou cartão padrão (quando o nome não casar)",
    defaultDestinationNone: "Nenhum",
    empty: {
      description:
        "Crie um token para que o Atalhos do iPhone mande cada pagamento da Carteira para Para lançar.",
      title: "Nenhum token ainda",
    },
    errors: {
      generic: "Não foi possível concluir esta ação. Tente novamente.",
      name: "Informe um nome (até 60 caracteres).",
      owner: "Escolha um dono.",
      ownerArchived:
        "Esta família está arquivada. Reative para criar um token.",
      tokenLimit: "Você já tem 10 tokens ativos. Revogue um para criar outro.",
    },
    expiresUntil: "{{label}} (até {{date}})",
    expiry: "Validade",
    expiryOption: {
      DAYS_90: "90 dias",
      NEVER: "Nunca",
      YEAR_1: "1 ano",
    },
    explanation:
      "Tokens para automações (como o app Atalhos do iPhone). Cada token libera um único recurso e não acessa o resto do app.",
    footnote:
      "A automação só alcança o app com a VPN ligada. Até 10 tokens ativos.",
    help: {
      authHeader: "Authorization: Bearer <token>",
      body: '{ "description": "Comerciante",\n  "amount": "Valor", "source": "Cartão",\n  "date": "Data atual", "kind": "EXPENSE" }',
      field: {
        amount: "amount = Valor",
        date: "date = Data atual",
        description: "description = Comerciante",
        kind: 'Use "kind": "INCOME" para criar receitas.',
        source: "source = Cartão",
      },
      method: "POST",
      sampleUrl: "https://<your API host>/api/v1/finance/inbox",
      scopeNote: "O token não acessa nenhuma outra parte do app.",
      step1: "Automação › Carteira › Ao tocar em qualquer cartão.",
      step2: "Obter conteúdo de URL, método POST, corpo JSON.",
      step3: 'Mostrar notificação com "message" da resposta.',
      step4: 'Ligue "continuar se falhar": a API só responde com a VPN ligada.',
      title: "Como usar no Atalhos",
      url: "URL",
    },
    itemsGoTo: "Itens vão para",
    lastUse: "Último uso",
    loadError: "Não foi possível carregar os tokens. Tente novamente.",
    name: "Nome",
    noAccessReason: "Você saiu dessa família: o token não cria mais itens.",
    noAccessReasonMissing: "Esta família não está mais disponível para você.",
    owner: "Dono",
    ownerUnavailable: "Indisponível",
    revoke: "Revogar",
    revokeConfirmAction: "Revogar",
    revokeConfirmMessage:
      "As automações com este token param de funcionar na hora.",
    revokeConfirmTitle: "Revogar token?",
    revoked: "Token revogado",
    scope: {
      FINANCE_INBOX_CREATE: "Criar itens Para lançar",
    },
    scopeLabel: "Permite",
    state: {
      ACTIVE: "Ativo",
      EXPIRED: "Expirado",
      NO_ACCESS: "Sem acesso",
      REVOKED: "Revogado",
    },
    stateLabel: "Estado",
    subtitle:
      "Tokens que liberam um único recurso para automações. O token aparece só uma vez.",
    title: "Integrações",
    vpnNote: "A automação só alcança o app com a VPN ligada.",
  },
  logout: "Sair",
  routeTitle: "Configurações",
  title: "Configurações",
};

export default configurations;
