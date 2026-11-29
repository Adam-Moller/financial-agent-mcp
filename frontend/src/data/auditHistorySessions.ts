import type { AuditSessionPreset, TelemetryStamp } from "../types/api";

const createTelemetry = (sessionId: string, latencyMs: number): TelemetryStamp => ({
  session_id: sessionId,
  mcp_sources: [
    "Plaid STDIO (Sandbox ins_109508)",
    "Pluggy Streamable HTTP (Open Finance Brasil)",
  ],
  deterministic_gatekeeper: "OK",
  cara_cracha_auditor: "APPROVED",
  auditor_attempts: 1,
  persona_profile: "DIDATICO_EXECUTIVO",
  llm_provider: "Deterministic-Gatekeeper-Engine",
  usd_brl_rate: 5.85,
  latency_ms: latencyMs,
});

export const AUDIT_HISTORY_SESSIONS: AuditSessionPreset[] = [
  {
    id: "hist-united-airlines-01",
    title: "1. Viagens Corporativas sem Sazonalidade",
    subtitle: "United Airlines — R$ 8.775,00 (3x US$ 500)",
    badge: "Loop 1 + Plaid",
    categoryTag: "TRAVEL & INFRA",
    amountLabel: "R$ 8.775,00",
    updatedAt: "Hoje, 14:20",
    followUpSuggestions: [
      "Como implementar a trava de 14 dias no cartão corporativo para economizar R$ 2.100/trimestre?",
      "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?",
    ],
    messages: [
      {
        id: "msg-ua-user-1",
        sender: "user",
        text: "Notei 3 lançamentos recorrentes de US$ 500 (R$ 2.925) na United Airlines fora do nosso calendário de feiras comerciais. Por que o custo médio de passagens subiu nesse período sem sazonalidade?",
        timestamp: "14:19",
      },
      {
        id: "msg-ua-cfo-1",
        sender: "cfo",
        timestamp: "14:20",
        telemetry: createTelemetry("hist-united-airlines-01", 118),
        text: `### Auditoria de Viagens Corporativas (\`United Airlines\` — R$ 8.775,00 / US$ 1,500.00)

* **Dados Plaid (\`ins_109508\`):** Identificamos **3 compras idênticas de US$ 500,00 (R$ 2.925,00 cada)** na \`United Airlines\` em datas próximas à abertura e faturamento de novos contratos com a \`Tectra Inc\`.
* **Inteligência Externa (Loop 1 — Macro & Eventos):** Cruzamos o período das emissões com eventos de grande porte e demanda hoteleira/aérea nas rotas corporativas (alta ocupação por congressos setoriais e eventos culturais nas praças de destino) somada à **emissão de última hora (janela < 7 dias)**, o que encareceu a tarifa base em **~38%**.

| Parâmetro de Emissão Aérea | Cenário Auditado (Spot < 7 dias) | Política Recomendada (>= 14 dias) | Economia Projetada |
| :--- | :---: | :---: | :---: |
| **Ticket Médio por Voo** | US$ 500,00 (R$ 2.925,00) | US$ 380,34 (R$ 2.225,00) | **- R$ 700,00 / emissão** |
| **Total Trimestral (3 emissões)** | US$ 1.500,00 (R$ 8.775,00) | US$ 1.141,02 (R$ 6.675,00) | **R$ 2.100,00 / trimestre** |

#### 🎯 Ação Recomendada (CFO):
Instituir **política de compra antecipada (mínimo 14 dias)** e concentrar deslocamentos da equipe comercial na mesma janela mensal, projetando **economia direta de R$ 2.100,00/trimestre (R$ 8.400,00/ano)** preservando 100% da operação comercial.`,
      },
    ],
  },
  {
    id: "hist-kfc-starbucks-02",
    title: "2. Convênio Corporativo & Alimentação",
    subtitle: "KFC R$ 8.775,00 vs. Starbucks R$ 76,00",
    badge: "Auditoria Semântica",
    categoryTag: "FOOD_AND_DRINK",
    amountLabel: "R$ 8.851,00",
    updatedAt: "Hoje, 13:45",
    followUpSuggestions: [
      "Qual a diferença de economia entre o convênio B2B direto (20%) e a migração para o PAT?",
      "Gere as 3 tabelas de padrões de gasto da empresa em BRL.",
    ],
    messages: [
      {
        id: "msg-kfc-user-1",
        sender: "user",
        text: "Tivemos R$ 8.775,00 (US$ 1.500) concentrados no KFC em 3 lançamentos grandes, enquanto o Starbucks tem várias compras pequenas de ~R$ 25. Houve mudança de padrão ou impacto de convênio?",
        timestamp: "13:44",
      },
      {
        id: "msg-kfc-cfo-1",
        sender: "cfo",
        timestamp: "13:45",
        telemetry: createTelemetry("hist-kfc-starbucks-02", 124),
        text: `### Auditoria Semântica de Estabelecimentos (\`FOOD_AND_DRINK\` — R$ 9.061,59)

* **Dados Plaid (\`ins_109508\`):** A auditoria diferencia dois perfis operacionais distintos dentro da mesma categoria \`FOOD_AND_DRINK\`:
  1. **\`KFC\` (3x US$ 500,00 / R$ 2.925,00 cada = R$ 8.775,00):** Padrão de *catering* / refeições coletivas para equipes operacionais ou eventos internos, e não almoço individual.
  2. **\`Starbucks\` (3x US$ 4,33 / R$ 25,33 cada = R$ 76,00):** Despesas pulverizadas de representação e reuniões rápidas de alinhamento.

| Estabelecimento | Frequência (90d) | Ticket Médio (BRL) | Total Acumulado (BRL) | Perfil de Despesa |
| :--- | :---: | :---: | :---: | :--- |
| **KFC** | 3x | R$ 2.925,00 | **R$ 8.775,00** (US$ 1,500.00) | Catering / Alimentação Coletiva |
| **Starbucks** | 3x | R$ 25,33 | **R$ 76,00** (US$ 12.99) | Café & Representação Comercial |

#### 🎯 Diagnóstico & Simulação de Convênio (CFO):
O volume concentrado de **R$ 8.775,00/trimestre** no \`KFC\` confere forte poder de barganha para formalizar um **convênio corporativo B2B (desconto de 15% a 20%)** — ou migrar para **vale-refeição com benefício fiscal (PAT)** — gerando uma **redução direta de R$ 1.316,25 a R$ 1.755,00 por ciclo** no centro de custo de Alimentação.`,
      },
    ],
  },
  {
    id: "hist-tectra-zombie-03",
    title: "3. Consultoria Recorrente & Escopo Oculto",
    subtitle: "Tectra Inc — R$ 8.775,00 (Zombie Spend B2B)",
    badge: "Zombie Spend",
    categoryTag: "GENERAL_SERVICES",
    amountLabel: "R$ 8.775,00",
    updatedAt: "Hoje, 11:30",
    followUpSuggestions: [
      "Como auditar o entregável da Tectra Inc e liberar R$ 5.850,00 em 60 dias?",
      "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?",
    ],
    messages: [
      {
        id: "msg-tec-user-1",
        sender: "user",
        text: "A Tectra Inc aparece com 3 cobranças exatas de US$ 500 (R$ 2.925) nos últimos 90 dias. Esse gasto está gerando retorno ou virou uma assinatura esquecida?",
        timestamp: "11:29",
      },
      {
        id: "msg-tec-cfo-1",
        sender: "cfo",
        timestamp: "11:30",
        telemetry: createTelemetry("hist-tectra-zombie-03", 131),
        text: `### Auditoria de *"Zombie Spend"* B2B (\`Tectra Inc\` — R$ 8.775,00 / US$ 1,500.00)

* **Dados Plaid (\`ins_109508\`):** Detectamos periodicidade exata — valor fixo de **US$ 500,00 (R$ 2.925,00)** repetido **3 vezes no trimestre**, somando **R$ 8.775,00** (exatamente o mesmo peso orçamentário das viagens aéreas na \`United Airlines\`).
* **Análise de Risco:** Contratos B2B de valor fixo redondo sem variação costumam indicar *retainers* automáticos de consultoria ou licenciamento que continuam rodando no cartão/conta mesmo após a entrega do projeto.

| Cenário de Intervenção (\`Tectra Inc\`) | Desembolso Mensal | Impacto em 60 Dias | Impacto Trimestral (90d) |
| :--- | :---: | :---: | :---: |
| **Manutenção Inercial (Atual)** | R$ 2.925,00 (US$ 500) | - R$ 5.850,00 | - R$ 8.775,00 |
| **Renegociação de Escopo (-30%)** | R$ 2.047,50 (US$ 350) | **+ R$ 1.755,00 livres** | **+ R$ 2.632,50 livres** |
| **Pausa / Cancelamento de 60 Dias** | R$ 0,00 | **+ R$ 5.850,00 imediatos** | **+ R$ 5.850,00 livres** |

#### 🎯 Ação Recomendada (CFO):
Auditar imediatamente o entregável vinculado ao centro de custo antes da próxima renovação mensal. O cancelamento ou **pausa de 60 dias libera R$ 5.850,00 imediatos** para o caixa operacional.`,
      },
    ],
  },
  {
    id: "hist-madison-uber-04",
    title: "4. Mobilidade Urbana & Mobilidade Ativa",
    subtitle: "Uber (6x R$ 34) vs. Madison Bicycle R$ 8.775,00",
    badge: "Desvio Contábil",
    categoryTag: "TRANSPORTATION",
    amountLabel: "R$ 8.980,86",
    updatedAt: "Ontem, 18:10",
    followUpSuggestions: [
      "Como fica o orçamento mensal de transporte após reclassificar a Madison Bicycle Center para Ativo Imobilizado?",
      "Por que o saldo dos cartões de crédito aparece positivo na Plaid?",
    ],
    messages: [
      {
        id: "msg-mad-user-1",
        sender: "user",
        text: "Por que temos uma compra única alta na Madison Bicycle Center (R$ 8.775) junto com 6 corridas curtas de Uber (~R$ 34) na mesma categoria de transporte?",
        timestamp: "18:09",
      },
      {
        id: "msg-mad-cfo-1",
        sender: "cfo",
        timestamp: "18:10",
        telemetry: createTelemetry("hist-madison-uber-04", 115),
        text: `### Detecção de Desvio de Categoria Contábil (\`TRANSPORTATION\` — R$ 8.980,86)

* **Dados Plaid (\`ins_109508\`):** Na categorização automática do banco (\`TRANSPORTATION\`), o sistema misturou **despesa corrente de deslocamento** (\`Uber\` — 6 corridas somando **R$ 205,86 / US$ 35.19**) com uma **aquisição de ativo / benefício corporativo** (\`Madison Bicycle Center\` — **US$ 1.500,00 / R$ 8.775,00**).

| Fornecedor (\`TRANSPORTATION\`) | Qtd | Valor Total (USD / BRL) | % da Categoria | Classificação Contábil Adequada |
| :--- | :---: | :---: | :---: | :--- |
| **Uber (063015 SF / 072515 SF)** | 6x | US$ 35,19 / **R$ 205,86** | 2,3% | **OPEX — Deslocamento Urbano** |
| **Madison Bicycle Center** | 3x | US$ 1.500,00 / **R$ 8.775,00** | 97,7% | **CAPEX — Ativo Imobilizado / Benefício** |

#### 🎯 Ação Recomendada (Organização Contábil):
Reclassificar o lançamento da \`Madison Bicycle Center\` (**R$ 8.775,00**) de *Despesa Operacional de Transporte (OPEX)* para **Ativo Imobilizado / Benefício de Mobilidade Corporativa**, evitando distorção no orçamento mensal de deslocamentos da equipe (cujo custo real recorrente é de apenas ~R$ 68,62/mês via Uber).`,
      },
    ],
  },
  {
    id: "hist-gusto-pay-05",
    title: "5. 📊 Sazonalidade da Folha Salarial (Gusto Pay)",
    subtitle: "Adicional de 1/3 de Férias + Horas Extras (Jan/Jun)",
    badge: "Folha & Liquidez",
    categoryTag: "PAYROLL_OPEX",
    amountLabel: "R$ 102.667,50",
    updatedAt: "Ontem, 16:05",
    followUpSuggestions: [
      "Como configurar a provisão preventiva de férias dentro dos aportes mensais do CD DEPOSIT?",
      "Considerando nosso saldo no Money Market e os depósitos mensais de US$ 1.000 no CD, qual o melhor plano de alocação de liquidez?",
    ],
    messages: [
      {
        id: "msg-gp-user-1",
        sender: "user",
        text: "Por que minha folha salarial (Gusto Pay) apresenta oscilação recorrente de ~R$ 1.500 a R$ 2.100 em determinados ciclos?",
        timestamp: "16:04",
      },
      {
        id: "msg-gp-cfo-1",
        sender: "cfo",
        timestamp: "16:05",
        telemetry: createTelemetry("hist-gusto-pay-05", 128),
        text: `### Auditoria Trabalhista & Fluxo de Caixa: Sazonalidade da Folha (\`Gusto Pay\`)

* **Base Auditada Plaid (\`ins_109508\`):** A folha salarial processada via \`ACH Electronic CreditGUSTO PAY 123456\` possui patamar base de **US$ 5.850,00/mês (R$ 34.222,50/mês)**, totalizando **R$ 102.667,50** no trimestre.
* **Explicação do Impacto Trabalhista e de Caixa:** Os meses de **janeiro e junho** concentram historicamente o maior volume de férias laborais da equipe, gerando simultaneamente dois efeitos sobre a folha:
  1. Pagamento do **adicional constitucional de 1/3 sobre férias**;
  2. Aumento de **horas extras** da equipe remanescente para cobrir a escala operacional.

| Ciclo da Folha (\`Gusto Pay\`) | Desembolso Base (BRL) | Oscilação Sazonal (1/3 + HE) | Estratégia de Cobertura |
| :--- | :---: | :---: | :--- |
| **Meses Ordinários** | R$ 34.222,50 | R$ 0,00 | Caixa Operacional (\`depository\`) |
| **Picos Sazonais (Jan / Jun)** | R$ 34.222,50 | **+ R$ 1.500,00 a R$ 2.100,00** | Reserva de Liquidez (\`CD DEPOSIT\`) |

#### 🎯 Recomendação Preventiva (CFO):
Instituir **provisionamento mensal preventivo de R$ 350,00/mês** vinculado aos aportes recorrentes na Reserva de Liquidez (\`CD DEPOSIT .INITIAL.\` de R$ 5.850,00/mês), garantindo que os picos de janeiro e junho sejam absorvidos sem pressionar o caixa operacional.`,
      },
    ],
  },
  {
    id: "hist-capex-centrifuga-06",
    title: "6. ⚙️ Viabilidade CAPEX: Centrífuga Industrial",
    subtitle: "Aquisição de R$ 20.000 via Reengenharia de OPEX",
    badge: "Simulação CAPEX",
    categoryTag: "CAPEX_STRATEGY",
    amountLabel: "R$ 20.000,00",
    updatedAt: "Ontem, 10:15",
    followUpSuggestions: [
      "Qual a diferença entre comprar à vista usando a Reserva de Liquidez vs. parcelar em 8,5 meses?",
      "Gere as 3 tabelas de padrões de gasto da empresa em BRL.",
    ],
    messages: [
      {
        id: "msg-cap-user-1",
        sender: "user",
        text: "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000 sem afetar a folha?",
        timestamp: "10:14",
      },
      {
        id: "msg-cap-cfo-1",
        sender: "cfo",
        timestamp: "10:15",
        telemetry: createTelemetry("hist-capex-centrifuga-06", 136),
        text: `### Parecer Estratégico de CAPEX: Aquisição de Centrífuga Industrial (R$ 20.000,00)

**Sim, a aquisição é 100% viável** com autofinanciamento puro e zero risco de inadimplência, mantendo a folha salarial da \`Gusto Pay\` (**R$ 34.222,50/mês**) integralmente blindada:

| Rubrica / Fornecedor | Gasto Trimestral (90d) | Gasto Mensal Atual | Meta de Eficiência CFO | Economia Mensal Gerada |
| :--- | :---: | :---: | :---: | :---: |
| **Folha (\`GUSTO PAY\`)** | R$ 102.667,50 | R$ 34.222,50 | **Inviolável (0% corte)** | R$ 0,00 |
| **Viagens (\`United Airlines\`)** | R$ 8.775,00 | R$ 2.925,00 | **Corte de 50%** | **+ R$ 1.462,50 / mês** |
| **Consultoria (\`Tectra Inc\`)** | R$ 8.775,00 | R$ 2.925,00 | **Redução de 30%** | **+ R$ 877,50 / mês** |
| **Economia Combinada** | — | — | **Reengenharia OPEX** | **+ R$ 2.340,00 / mês** |

#### 🎯 Plano de Autofinanciamento Aprovado pelo Compliance Guard:
1. **Payback via OPEX (8,5 meses):** A economia mensal líquida de **R$ 2.340,00/mês (US$ 400,00/mês)** quita os **R$ 20.000,00** da centrífuga em **8,5 meses** sem retirar 1 centavo do capital de giro.
2. **Desembolso à Vista com Cobertura de Reserva:** Caso opte por desconto à vista, o valor representa apenas **7,7%** da Reserva de Liquidez atual (**R$ 259.798,50**), sendo 100% recomposto em 8,5 meses pela economia gerada.`,
      },
    ],
  },
];
