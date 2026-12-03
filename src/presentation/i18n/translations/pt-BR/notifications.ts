const notifications = {
  allOff: "Todos os avisos estão desligados",
  allOffAction: "Abrir configurações",
  bell: {
    label_one: "Avisos, {{count}} não lido",
    label_other: "Avisos, {{count}} não lidos",
    none: "Avisos",
  },
  delivery: {
    legendConfirmed: "Confirmado: o aviso apareceu neste aparelho",
    legendUnconfirmed:
      "Sem confirmação: pode não ter chegado, ou o aparelho não conseguiu avisar",
    rule1:
      "Quando um aviso chega, o aparelho confirma. Sem confirmação, o mesmo aviso é enviado de novo depois de 30 minutos, 2 horas e 4 horas, substituindo o anterior, nunca no horário silencioso.",
    rule2:
      "Os reenvios param quando qualquer aparelho seu confirma, quando você lê o aviso ou quando abre o app.",
    title: "Como a entrega funciona",
  },
  devices: {
    confirmed: "Último aviso confirmado: {{day}}, {{time}}",
    confirmedShort: "Confirmado {{day}}, {{time}}",
    noDeliveries: "Nenhum aviso enviado ainda",
    unconfirmed: "Avisos sem confirmação desde {{day}}, {{time}}",
    unconfirmedHint: "Abra o Life Planner neste aparelho para conferir.",
    unconfirmedShort: "Sem confirmação desde {{day}}",
  },
  empty: "Nenhum aviso nos últimos 30 dias",
  error: "Não foi possível carregar os avisos.",
  filter: {
    all: "Todos",
    finance: "Finanças",
    stock: "Estoque",
    unread: "Não lidos · {{count}}",
  },
  footer: "Mostra os últimos 30 dias",
  group: {
    dueToday: "Vence hoje",
    overdue: "Vencidos e atrasados",
    upcoming: "Nos próximos dias",
  },
  itemCount_one: "{{count}} item",
  itemCount_other: "{{count}} itens",
  loadMore: "Carregar mais",
  markAllRead: "Marcar todos como lidos",
  marketData: {
    BRAPI_EXHAUSTED: "Cota da Brapi esgotada",
    BRAPI_RESERVED: "Brapi em {{percent}}% da cota",
    CLOSE_MISSING: "Cotações de fechamento não atualizadas ({{count}} ativos)",
  },
  openSettings: "Preferências de avisos",
  permission: {
    blocked: "Notificações bloqueadas. Abrir ajustes do aparelho",
    blockedWeb:
      "Notificações bloqueadas. Permita nas configurações do navegador para este site.",
    body: "Você tem {{count}} coisas para acompanhar. Um resumo por dia às {{time}}, e só o urgente fora dele.",
    enable: "Ativar",
    iosWeb:
      "No iPhone, adicione o Life Planner à Tela de Início para receber push",
    later: "Agora não",
    title: "Receba avisos de validade e contas",
  },
  settings: {
    daysBefore_one: "{{count}} dia antes",
    daysBefore_other: "{{count}} dias antes",
    devices: "Dispositivos",
    devicesHint:
      "Recebem push os dispositivos ligados. Sem uso há 60 dias, saem sozinhos.",
    deviceUnused: "Último uso {{date}}",
    enableHere: "Ativar neste dispositivo",
    error: "Não foi possível salvar. Tente de novo.",
    families: "Famílias",
    familiesHint:
      "Avisos do que é da família. Os seus itens e contas pessoais sempre avisam.",
    itemWindow: "Usa o aviso de cada item",
    leadDays: "Dias de antecedência",
    platform: {
      ANDROID: "Android",
      IOS: "iPhone/iPad",
      WEB: "Web",
    },
    quiet: "Horário silencioso",
    quietFrom: "Silêncio a partir de",
    quietTo: "Até",
    remove: "Remover",
    summaryInQuiet: "Escolha um horário fora do silêncio",
    summaryTime: "Resumo diário às",
    test: "Enviar aviso de teste",
    testSent: "Aviso de teste enviado.",
    thisDevice: "este",
    timeZone: "Fuso horário (deste aparelho)",
    title: "Notificações",
    types: "Tipos de aviso",
    when: "Quando avisar",
  },
  summary: {
    title: "Hoje: {{count}} avisos",
    titleUrgent: "Hoje: {{urgent}} vencem, {{upcoming}} nos próximos dias",
  },
  title: "Avisos",
  type: {
    FINANCE_BILL_DUE: "Conta a pagar",
    FINANCE_INVOICE_DUE: "Fatura vencendo",
    INVESTMENT_REVIEW_DUE: "Revisões de investimentos",
    MARKET_DATA_SOURCE: "Fontes de dados de mercado",
    STOCK_EXPIRING: "Validade chegando",
    STOCK_OPENED_EXPIRING: "Aberto perto de vencer",
  },
  urgent: {
    bill: "Conta vence hoje: {{name}}",
    invoice: "Fatura vence hoje: {{name}}",
    stock: "Vence hoje: {{name}}",
  },
};

export default notifications;
