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
    routines: "Rotinas",
    stock: "Estoque",
    travel: "Viagens",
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
  reminderBadge: "LEMBRETE · {{time}}",
  routineNotice: {
    action: {
      overdue: "Ver atrasadas",
      summary: "Abrir resumo",
      today: "Abrir na Hoje",
    },
    and: "e",
    andMore: "e mais {{count}}",
    badge: {
      LATE: "ATRASO",
      REMINDER: "LEMBRETE · {{time}}",
      SUMMARY: "RESUMO",
      TURN: "VEZ NÃO FEITA",
    },
    body: {
      goalProgress: "{{task}}: {{total}} de {{goal}} {{unit}}",
      habitsLine: "Hábitos: {{list}}",
      lastChance: "última chance hoje",
      late: "Era às {{time}}",
      summaryOverdue: "{{count}} atrasadas",
      summaryToday: "Rotinas hoje: {{count}} suas ({{timed}} com hora)",
      turnHint: "Se não der, peça uma troca.",
      turnMissed: "perdidas {{dates}}",
    },
    mode: {
      ASSIGNEE: "responsável",
      ROTATION: "rodízio",
    },
    title: {
      lateMany: "{{count}} tarefas atrasadas",
      lateOne: "{{task}} está atrasada",
      nowMany: "{{count}} tarefas agora",
      turnOther: "{{name}} não fez {{task}} nas últimas {{count}} vezes",
      turnSelf: "Você não fez {{task}} nas últimas {{count}} vezes",
    },
    whose: {
      ANY_MEMBER: "qualquer um pode fazer",
      MINE: "sua vez",
      PERSONAL: "",
      SEVERAL: "você e {{name}}",
    },
  },
  routineSwap: {
    accepted: '{{name}} pegou "{{task}}" {{when}}.',
    changed: '{{name}} mudou "{{task}}" {{when}} para {{owner}}.',
    newPass:
      "{{name}} pede para você pegar uma tarefa: {{task}} · {{when}}. Toque para aceitar ou recusar.",
    newSwap: "{{name}} propõe uma troca: {{theirs}} por {{yours}}.",
    refused: '{{name}} recusou "{{task}}" {{when}}.',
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
    previewKind: {
      LATE: "Atraso de 1 hora, se não marcar",
      REMINDER: "Lembrete na hora",
      REMINDER_GROUP: "Lembrete na hora, agrupado",
      SUMMARY: "Tarefas do dia, dentro do resumo",
    },
    quiet: "Horário silencioso",
    quietFrom: "Silêncio a partir de",
    quietTo: "Até",
    remove: "Remover",
    routineFoot:
      'Desligar aqui vale para todas as rotinas. Para calar uma rotina só para você, use o sino "Avisos desta rotina" no detalhe dela.',
    routineGroup: "Rotinas",
    routineHint: {
      ROUTINE_ALERT:
        "Um push quando a tarefa com hora fica 1 hora sem marcação, e quando alguém da família não fez a vez dele 3 vezes seguidas.",
      ROUTINE_COMMENT:
        "Aviso urgente quando alguém menciona você ou comenta numa tarefa sua",
      ROUTINE_DAY:
        'Linhas de Rotinas no resumo diário: suas tarefas de hoje e as atrasadas, com "última chance hoje".',
      ROUTINE_POINTS:
        "Aviso urgente quando alguém pede uma recompensa, responde ao seu pedido ou a família bate a meta do mês",
      ROUTINE_REMINDER:
        'Tarefas com hora exata, na hora marcada. Para quem é a vez; em "vários", cada responsável; em "qualquer membro", todos. Várias no mesmo minuto viram um push só.',
      ROUTINE_REPORT: "Segunda e dia 1, no horário do resumo",
      ROUTINE_SWAP:
        "Aviso urgente quando alguém pede para você pegar ou trocar uma tarefa, responde ao seu pedido ou muda de quem é a vez",
    },
    routineNew: "NOVO",
    routineQuietHint:
      "Lembrete de rotina que cai no horário silencioso não é enviado: a tarefa já está no resumo da manhã.",
    summaryInQuiet: "Escolha um horário fora do silêncio",
    summaryTime: "Resumo diário às",
    test: "Enviar aviso de teste",
    testSent: "Aviso de teste enviado.",
    thisDevice: "este",
    timeZone: "Fuso horário (deste aparelho)",
    title: "Notificações",
    todayPreview: "Hoje você receberia",
    todayPreviewEmpty: "Nenhum aviso de rotina com os tipos desligados.",
    travelGroup: "Viagens",
    travelHelp:
      "Aviso com hora marcada só para reservas. O resto vem no resumo diário, menos dois avisos urgentes durante a viagem. Abra o app ao chegar para os avisos seguirem o fuso de lá.",
    travelHint: {
      TRAVEL_BOOKING:
        "Push com hora marcada antes de voo, check-in, retirada do carro e mais",
      TRAVEL_BUDGET: "Aviso urgente, 1 por estado",
      TRAVEL_CLOSING:
        "Só no resumo diário: fatura fechou ou vence com gastos estimados",
      TRAVEL_DAY_EXPENSES: "Aviso urgente, 1 por dia às 20:00",
      TRAVEL_FX_ALERT:
        "Aviso urgente quando a cotação chega no seu alerta, 1 por dia",
      TRAVEL_PREPARATION:
        "Só no resumo diário: checklist, reservas a fazer ou pagar",
      TRAVEL_STATUS: "Só no resumo diário: sugestão de iniciar e concluir",
    },
    types: "Tipos de aviso",
    when: "Quando avisar",
  },
  summary: {
    financeInbox: "{{count}} itens para lançar",
    title: "Hoje: {{count}} avisos",
    titleUrgent: "Hoje: {{urgent}} vencem, {{upcoming}} nos próximos dias",
  },
  title: "Avisos",
  travel: {
    bookingLine: "{{event}}{{time}}: {{title}}",
    budgetDay: "{{trip}}: gastos de hoje passaram do valor do dia",
    budgetOver: "{{trip}}: orçamento estourado",
    budgetWarning: "{{trip}}: orçamento em 80%",
    closingClosed:
      "Fatura do {{card}} fechou: confira {{count}} gastos da viagem {{trip}}",
    closingDue:
      "Fatura do {{card}} vence dia {{day}}: {{count}} gastos de {{trip}} ainda estimados",
    dayExpenses: "{{trip}}: nenhum gasto lançado hoje",
    event: {
      CAR_PICKUP: "Retirada do carro",
      CAR_RETURN: "Devolução do carro",
      CHECK_IN: "Check-in",
      CHECK_OUT: "Check-out",
      FLIGHT: "Voo",
    },
    fxAlert: "{{trip}}: {{currency}} a {{rate}}, faltam {{left}}",
    late: "atrasado",
    leftToPay: "{{booking}}: falta pagar",
    preparation: "Preparação: {{items}}",
    statusEnd: "Viagem a {{trip}} terminou ontem: Concluir",
    statusStart: "Viagem a {{trip}} começa hoje: Iniciar",
    toBook: "{{booking}}: a reservar",
  },
  type: {
    FINANCE_BILL_DUE: "Conta a pagar",
    FINANCE_INBOX: "Para lançar",
    FINANCE_INVOICE_DUE: "Fatura vencendo",
    INVESTMENT_REVIEW_DUE: "Revisões de investimentos",
    MARKET_DATA_SOURCE: "Fontes de dados de mercado",
    ROUTINE_ALERT: "Atrasos e vez não feita",
    ROUTINE_COMMENT: "Comentários",
    ROUTINE_DAY: "Tarefas do dia",
    ROUTINE_POINTS: "Pontos e recompensas",
    ROUTINE_REMINDER: "Lembrete na hora",
    ROUTINE_REPORT: "Relatório da semana e do mês",
    ROUTINE_SWAP: "Trocas",
    STOCK_EXPIRING: "Validade chegando",
    STOCK_OPENED_EXPIRING: "Aberto perto de vencer",
    TRAVEL_BOOKING: "Reservas",
    TRAVEL_BUDGET: "Orçamento",
    TRAVEL_CLOSING: "Conferir fatura",
    TRAVEL_DAY_EXPENSES: "Gastos do dia",
    TRAVEL_FX_ALERT: "Alerta de câmbio",
    TRAVEL_PREPARATION: "Preparação",
    TRAVEL_STATUS: "Iniciar e concluir viagem",
  },
  urgent: {
    bill: "Conta vence hoje: {{name}}",
    invoice: "Fatura vence hoje: {{name}}",
    stock: "Vence hoje: {{name}}",
  },
};

export default notifications;
