# Apex Treasury & Wealth Copilot 🏦⚡

> **Copiloto Multiagente de Tesouraria Corporativa & Alocação de Capital construído sobre Model Context Protocol (MCP) e Arquitetura Orientada a Eventos (CQRS / Dual-Loop)**  
> Projeto Final — Bootcamp Bradesco GenAI & Dados (DIO) • Portfólio de Engenharia de Sistemas de IA.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render%20%E2%80%A2%20Online-10B981?style=flat-square&logo=render&logoColor=white)](https://financial-agent-mcp.onrender.com/)
[![Architecture](https://img.shields.io/badge/Architecture-Dual--Loop%20Event--Driven%20%2B%20MCP-0A66C2?style=flat-square)](#3-arquitetura-em-dois-loops-desacoplados-cqrs--event-driven)
[![Backend](https://img.shields.io/badge/Backend-Python%203.11%2B%20%7C%20FastAPI%20%7C%20Pydantic%20v2-3776AB?style=flat-square)](#9-estrutura-real-do-repositório)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20TypeScript%20%7C%20Tailwind%20v4-06B6D4?style=flat-square)](#1-galeria-visual-da-aplicação)
[![MCP](https://img.shields.io/badge/MCP-Plaid%20STDIO%20%2B%20Pluggy%20Streamable%20HTTP-10B981?style=flat-square)](#6-como-configurar-os-servidores-mcp-pluggy--plaid)
[![Security](https://img.shields.io/badge/Guardrails-DeterministicGuard%20%2B%20Compliance%20Guard-6366F1?style=flat-square)](#5-decisões-de-arquitetura-adrs--architecture-decision-records)

> 🌐 **Aplicação no Ar (Live Demo):** Acesse o cockpit completo em produção no Render: **[https://financial-agent-mcp.onrender.com/](https://financial-agent-mcp.onrender.com/)**  
> *(Nota de infraestrutura: hospedado no plano gratuito do Render — caso a instância esteja hibernada após inatividade, o primeiro carregamento pode levar ~30 a 50 segundos).*

> ⚠️ **Aviso Transparente de Dados Fictícios (Laboratório Sandbox):** Todos os dados bancários, as **14 contas** e as **48 transações** demonstrados nesta aplicação provêm exclusivamente do ambiente sintético de testes **Plaid Sandbox (`ins_109508` — First Platypus Bank)**, combinados à documentação técnica oficial do **Open Finance Brasil** consultada via **Pluggy MCP (`https://mcp.pluggy.ai/mcp`)**. Os valores originais em dólar são convertidos de forma declarada e auditável pela taxa **1 USD = R$ 5,85** (*PTAX Referencial Demonstrativa*). Nenhuma conta real, dado pessoal ou chave privada está exposta ou versionada neste repositório.

---

## 1. Galeria Visual da Aplicação

### Visão Desktop (1440×900) — Cockpit Executivo & Simulação Auditada de CAPEX
O painel esquerdo consolida **Caixa Operacional (`R$ 106.347,15`)**, **Reserva de Liquidez (`R$ 259.798,50`)**, **Passivo em Cartões (`R$ 31.765,50`)**, aportes recorrentes em **`CD DEPOSIT`** e os relatórios JSON do **Loop 1**. À direita, o **Chat CFO** responde à simulação de compra de uma **centrífuga industrial de R$ 20.000,00** mediante corte de 50% em viagens (`United Airlines`) e renegociação de 30% em consultoria (`Tectra Inc`), preservando 100% da folha salarial (`Gusto Pay`), com o selo de auditoria pré-push (`🛡️ MCP: Plaid + Pluggy | Gatekeeper Python: OK | Compliance Guard: APPROVED`):

![Visão Geral Desktop e Simulação de CAPEX](docs/screenshots/01-desktop-dashboard-chat.png)

### Auditoria de Transações (1440×900) — As 3 Tabelas de Padrões de Gasto em USD e BRL
Renderização em tempo real das **3 tabelas consolidadas de padrões de gasto** (Categorias/Centros de Custo, Top Fornecedores e Recorrências detectadas nas 48 transações da instituição `ins_109508`), acompanhada do detalhamento por centro de custo na coluna lateral:

![3 Tabelas de Padrões de Gasto no Chat CFO](docs/screenshots/02-tabelas-padroes-gasto.png)

<details>
<summary><strong>📱 Clique para expandir: Central de Alertas Proativos (Loop 1) &amp; Design Mobile-First (412×915)</strong></summary>

<br />

#### Central de Alertas Proativos (Output do Loop 1 Assíncrono)
Os agentes de vigilância em background (`backend/workers/market_watcher.py`) geram alertas acionáveis sem depender de perguntas do usuário. Cada alerta possui o botão **"Analisar com CFO ->"**, que injeta o contexto quantitativo diretamente na esteira do Loop 2:

![Central de Alertas Proativos Loop 1](docs/screenshots/03-central-alertas-loop1.png)

#### Arquitetura Responsiva Mobile-First (412×915)
Em telas móveis (`< 1024px`), os accordions laterais transformam-se em uma barra horizontal compacta com **4 pílulas interativas** (`Caixa & Passivo`, `Câmbio & Ativos`, `Centros de Custo`, `Relatórios Loop 1`) que abrem gavetas deslizantes (*Bottom Sheet*), mantendo os chips de 1 clique e a barra de digitação sempre acessíveis na zona ergonômica do polegar:

![Visão Responsiva Mobile-First](docs/screenshots/04-mobile-first-view.png)

</details>

---

## 2. Contexto de Produto: "Onde o Cliente Já Está"

Em vez de criar mais um chatbot bancário isolado para responder apenas *"qual é o meu saldo?"*, o **Apex Treasury & Wealth Copilot** leva a inteligência bancária via **MCP** para o local onde a decisão financeira realmente acontece: **o Cockpit de Tesouraria, ERP e Alocação de Capital de PMEs e Gestores Financeiros (CFOs)**.

É no instante em que o diretor avalia a compra de um equipamento industrial (CAPEX), audita faturas de cartões corporativos por centro de custo ou define quanto alocar em renda fixa frente à volatilidade cambial que ele precisa cruzar dados bancários padronizados com regras de negócio e governança.

### Mapa de Dados e Fontes MCP

| Pergunta / Decisão do Cliente no Cockpit | O que o Assistente Responde | Fonte Oficial do Dado |
| :--- | :--- | :--- |
| **Viabilidade de CAPEX** (*"Se eu cortar 50% das viagens da United Airlines e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?"*) | Calcula a economia mensal (`R$ 2.340,00/mês`), o payback via OPEX (`8,5 meses`) e a alternativa de compra à vista usando `7,7%` da reserva sem tocar na folha (`Gusto Pay`). | **Plaid MCP (`ins_109508`)** + Relatório CAPEX do **Loop 1 (`data/market_intelligence.json`)** |
| **Auditoria de Passivos** (*"Por que o saldo dos cartões de crédito aparece positivo na Plaid?"*) | Explica a natureza credora/devedora das contas `credit` e `loan`, detalha as faturas (`US$ 5.430,00 / R$ 31.765,50`) e demonstra o cálculo da Liquidez Líquida Real (`R$ 334.380,15`). | **Plaid MCP (`accounts/balance/get`)** + Normalizador Contábil ([`plaid_client.py`](backend/mcp_clients/plaid_client.py)) |
| **Padrões de Gasto (90 dias)** (*"Gere as 3 tabelas de padrões de gasto da empresa em BRL."*) | Gera as 3 tabelas em Markdown (Centros de Custo, Top Fornecedores e Recorrências) em `USD` e `BRL` (`1 USD = R$ 5,85`). | **Plaid MCP (`transactions/get` — 48 transações)** + [`plaid_spending_patterns_tables.md`](docs/assets/plaid_spending_patterns_tables.md) |
| **Alocação de Liquidez & Câmbio** (*"Como estão nossos aportes em CD DEPOSIT frente ao risco cambial?"*) | Analisa os 3 aportes recorrentes de `US$ 1.000,00 (R$ 5.850,00)` em Certificados de Depósito e o hedge natural da reserva no *Plaid Money Market*. | **Plaid MCP** + Agentes de Câmbio & Liquidez do **Loop 1** ([`market_watcher.py`](backend/workers/market_watcher.py)) |
| **Arquitetura Open Finance Brasil** (*"O que é um Item e um Connector na Pluggy?"*) | Explica o papel de `Connector` (`ID >= 600`, FAPI/OAuth) e `Item` (consentimento vivo e webhooks) citando links oficiais da documentação. | **Pluggy MCP Server** (`https://mcp.pluggy.ai/mcp` via Streamable HTTP) + [`pluggy_item_connector_mcp_response.json`](docs/assets/pluggy_item_connector_mcp_response.json) |
| **Auditoria Multimodal de CAPEX (`+` / 1-Clique)** (*Anexo de `Proposta Centrífuga.pdf`, CSV, Foto ou Vídeo de equipamento*) | Extrai texto/metadados do anexo (`.pdf`, `.csv`, `.txt`, `.json`, `.png`, `.jpg`, `.mp4`), valida segurança no `DeterministicGuard` e cruza o valor (`R$ 20.000,00`) com o caixa da `ins_109508`, emitindo o selo `Anexo Auditado: OK`. | **Extrator Multimodal** ([`attachment_extractor.py`](backend/orchestrator/attachment_extractor.py)) + **Plaid MCP (`ins_109508`)** + **Deterministic Gatekeeper** |
| **Continuidade do Histórico de Consultas (6 Sessões)** (*Retomada de auditoria de Viagens, KFC/PAT, Tectra Zombie Spend, Mobilidade ou Sazonalidade da Folha*) | Carrega instantaneamente a conversa auditada e envia o histórico no payload (`history_context`) para que o Agente CFO responda às perguntas seguintes com coerência contextual. | **Sidebar / Drawer de Histórico** ([`AuditHistorySidebar.tsx`](frontend/src/components/AuditHistorySidebar.tsx)) + **Motor Determinístico Contextual** ([`deterministic_reasoner.py`](backend/orchestrator/deterministic_reasoner.py)) |

---

## 3. Arquitetura em Dois Loops Desacoplados (CQRS / Event-Driven)

O sistema separa a **leitura/vigilância contínua de contexto** (**Loop 1 Assíncrono**) do **atendimento conversacional auditado** (**Loop 2 Síncrono**), garantindo latência mínima e previsibilidade determinística.

```mermaid
flowchart TD
    classDef loop1 fill:#1e293b,stroke:#64748b,stroke-width:2px,color:#f8fafc
    classDef mcp fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#f8fafc
    classDef loop2 fill:#1e1b4b,stroke:#6366f1,stroke-width:2px,color:#f8fafc
    classDef guard fill:#172554,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
    classDef ui fill:#090d16,stroke:#94a3b8,stroke-width:2px,color:#f8fafc

    subgraph L1["Loop 1 — Vigilância Assíncrona (backend/workers/market_watcher.py)"]
        direction TB
        W_FX["Agente de Câmbio & Macro (USD/BRL + Passivo em Moeda Forte)"]:::loop1
        W_LIQ["Agente de Alocação & Liquidez (CD DEPOSIT + Money Market)"]:::loop1
        W_CAPEX["Agente Auditor de Centros de Custo & CAPEX (United / Tectra / Gusto Pay)"]:::loop1
        JSON_INTEL[("data/market_intelligence.json\ndata/proactive_alerts.json")]:::loop1

        W_FX --> JSON_INTEL
        W_LIQ --> JSON_INTEL
        W_CAPEX --> JSON_INTEL
    end

    subgraph MCP_SERVERS["Servidores Model Context Protocol (MCP)"]
        PLAID_MCP["Plaid MCP Server\n(STDIO: uvx mcp-server-plaid | Sandbox ins_109508)"]:::mcp
        PLUGGY_MCP["Pluggy MCP Server\n(Streamable HTTP: https://mcp.pluggy.ai/mcp)"]:::mcp
    end

    subgraph L2["Loop 2 — Orquestrador Síncrono, Multimodal & Esteira Pré-Push (backend/orchestrator/)"]
        direction TB
        STATE["Montador de SessionState Imutável (frozen=True)\nInversão de Sinal Contábil Plaid + Câmbio Declarado 1 USD = R$ 5,85"]:::loop2
        MULTIMODAL["MultimodalAttachmentExtractor (attachment_extractor.py)\nExtração de PDF/CSV/TXT/JSON + Metadados de Fotos e Vídeos (<= 10MB)"]:::loop2
        STAGE1["1. CFOStrategistAgent & DeterministicFinancialReasoner\n(Análise Quantitativa, Memória history_context & Cruzamento Multimodal)"]:::loop2
        STAGE2["2. Barreira 1: DeterministicGuard (Python + Pydantic)\n(Isolamento session_id + Regex Anti-Leak + Teto Numérico + Allowlist Anexo)"]:::guard
        STAGE3["3. Barreira 2: Compliance & Risk Guard (ComplianceAuditorAgent)\n(Validação Factual vs. SessionState + Conformidade Regulatória)"]:::guard
        STAGE4["4. PersonaAdapterAgent\n(Modo Executivo/Didático vs. Modo Técnico/CFO)"]:::loop2

        STATE --> STAGE1
        MULTIMODAL --> STAGE1
        STAGE1 --> STAGE2
        STAGE2 --> STAGE3
        STAGE3 -- "REJECTED (Autocorreção)" --> STAGE1
        STAGE3 -- "APPROVED" --> STAGE4
    end

    subgraph FRONTEND["Frontend Cockpit Mobile-First & Desktop Grid (frontend/src/)"]
        UI_TOUR["GuidedTourModal (5 Passos c/ Posicionamento Anti-Colisão + Sub-Tours) & ContextualHelpTooltip (?)"]:::ui
        UI_HISTORY["AuditHistorySidebar (Sidebar Recolhível Desktop / Drawer Mobile c/ 6 Sessões Auditadas)"]:::ui
        UI_BANNER["SandboxBanner (Aviso Dados Fictícios + Câmbio Declarado)"]:::ui
        UI_PANEL["ExecutivePanel (Accordions Desktop / Gavetas Mobile + Alertas Loop 1)"]:::ui
        UI_CHAT["CfoChatPanel (Botão '+' Multimodal + Simulador PDF 1-Clique + Input 4 Linhas + Selo Compliance Guard)"]:::ui
    end

    JSON_INTEL -- "GET /api/intelligence/dashboard" --> UI_PANEL
    UI_PANEL -- "POST /api/intelligence/run-cycle" --> W_FX
    UI_PANEL -- "Botão: Analisar com CFO ->" --> UI_CHAT
    UI_HISTORY -- "Carrega Sessão + history_context" --> UI_CHAT
    JSON_INTEL --> STATE
    PLAID_MCP -- "14 Contas + 48 Transações" --> STATE
    PLUGGY_MCP -- "Docs Oficiais Item & Connector" --> STATE
    UI_CHAT -- "POST /api/v1/chat (Texto + history_context + attachment)" --> STATE
    UI_CHAT -- "Anexo (.pdf/.csv/.png/.mp4)" --> MULTIMODAL
    STAGE4 -- "ChatResponse + TelemetryStamp (Anexo Auditado: OK)" --> UI_CHAT
```

### Endpoints REST Expostos pelo Backend (`backend/main.py`)

| Método & Rota | Módulo Responsável | Descrição Técnica |
| :--- | :--- | :--- |
| `GET /api/intelligence/dashboard` | [`backend/api/routes/intelligence.py`](backend/api/routes/intelligence.py) | Retorna em chamada única os KPIs determinísticos (USD/BRL), Centros de Custo, os 3 relatórios do `market_intelligence.json` e os alertas proativos do Loop 1. |
| `POST /api/intelligence/run-cycle` | [`backend/api/routes/intelligence.py`](backend/api/routes/intelligence.py) | Executa um novo ciclo de vigilância assíncrona dos agentes de background, atualiza `data/market_intelligence.json` e `data/proactive_alerts.json` e retorna os alertas atualizados. |
| `POST /api/v1/chat` | [`backend/api/routes/chat.py`](backend/api/routes/chat.py) | Executa o Loop 2 completo (`SessionState` imutável + 4 estágios da esteira pré-push) e retorna `ChatResponse` com `TelemetryStamp`. |
| `GET /api/v1/treasury/overview` | [`backend/api/routes/treasury.py`](backend/api/routes/treasury.py) | Retorna o resumo determinístico `TreasuryKpiSummary` com `FxConversionMeta` e `CostCenterSummary`. |
| `GET /api/v1/treasury/accounts` | [`backend/api/routes/treasury.py`](backend/api/routes/treasury.py) | Lista as 14 contas normalizadas da instituição `ins_109508` com classificação de ativo/passivo (`is_liability`). |
| `GET /api/v1/treasury/transactions` | [`backend/api/routes/treasury.py`](backend/api/routes/treasury.py) | Lista as 48 transações normalizadas com sinal invertido (`signed_amount_usd` / `signed_amount_brl`) e centro de custo. |
| `GET /api/v1/alerts` & `POST /api/v1/alerts/run-cycle` | [`backend/api/routes/alerts.py`](backend/api/routes/alerts.py) | Consulta e reexecuta o feed de alertas proativos (`ProactiveAlertsFeed`). |
| `GET /api/v1/mcp/status` & `GET /api/v1/mcp/explain-open-finance` | [`backend/api/routes/mcp_status.py`](backend/api/routes/mcp_status.py) | Diagnóstico de conectividade dos servidores MCP (Plaid STDIO + Pluggy Streamable HTTP) e consulta documental direta. |

---

## 4. Explicação Contábil e Caminho Ponta a Ponta de uma Resposta

### 4.1. O Caminho Completo: Da Pergunta (ou Anexo Multimodal) ao Endpoint MCP e de Volta
1. **Captura Multimodal & Contextual na Interface ([`CfoChatPanel.tsx`](frontend/src/components/CfoChatPanel.tsx) & [`AuditHistorySidebar.tsx`](frontend/src/components/AuditHistorySidebar.tsx)):** O usuário pode:
   - Digitar na **caixa de texto auto-expansível até 4 linhas** (com barra de rolagem lateral para textos longos);
   - Clicar no botão **`+` Multimodal (`44×44px`)** para anexar documentos (`.pdf`, `.csv`, `.txt`, `.json`), fotos (`.png`, `.jpg`, `.jpeg`, `.webp`) ou vídeos curtos (`.mp4`, `.webm` até 10MB) com card de preview antes do envio — ou acionar o botão de 1 clique **"📎 Simular Anexo (Proposta Centrífuga.pdf)"**;
   - Retomar qualquer uma das **6 sessões pré-populadas do Histórico de Consultas** (que injeta automaticamente a conversa anterior em `history_context`).
   O cliente HTTP ([`frontend/src/services/api.ts`](frontend/src/services/api.ts)) envia um `POST /api/v1/chat` com `session_id`, `message`, `persona`, `history_context` e `attachment`. Nenhuma credencial trafega pelo cliente.
2. **Montagem Concorrente do `SessionState` ([`pipeline.py`](backend/orchestrator/pipeline.py)):** O `CopilotOrchestrator.build_session_state()` abre um `asyncio.TaskGroup` para buscar simultaneamente:
   - As 14 contas, 48 transações e KPIs agregados via [`PlaidMcpClient.fetch_financial_data()`](backend/mcp_clients/plaid_client.py);
   - Os trechos oficiais da documentação do Open Finance Brasil via [`PluggyMcpClient.query_documentation()`](backend/mcp_clients/pluggy_client.py);
   - O relatório consolidado pelo Loop 1 em [`data/market_intelligence.json`](data/market_intelligence.json).
   Todos os objetos são congelados em uma instância imutável [`SessionState(frozen=True)`](backend/schemas/session.py).
3. **Estágio 1 — Raciocínio Financeiro & Extração Multimodal ([`cfo_strategist.py`](backend/orchestrator/cfo_strategist.py), [`deterministic_reasoner.py`](backend/orchestrator/deterministic_reasoner.py) & [`attachment_extractor.py`](backend/orchestrator/attachment_extractor.py)):** Extrai texto e metadados de PDFs, CSVs, JSONs, imagens ou vídeos anexados, combina com a memória da sessão (`history_context`) e gera a resposta analítica e as tabelas Markdown ancoradas estritamente nos números do `SessionState`.
4. **Estágio 2 — Barreira 1 ([`deterministic_guard.py`](backend/orchestrator/deterministic_guard.py)):** Código Python puro valida se `expected_session_id == state.session_id` (prevenção contra vazamento cruzado de sessão), inspeciona o anexo multimodal (bloqueando extensões executáveis perigosas como `.exe`, `.bat`, `.ps1`, `.sh`, `.js` e arquivos `> 10MB`), faz varredura regex contra qualquer padrão de token (`access-sandbox-*`, `public-sandbox-*`, `AIza*`, `sk-*` ou segredos configurados no servidor) e verifica se os montantes em BRL citados respeitam o teto matemático do patrimônio.
5. **Estágio 3 — Barreira 2: `Compliance & Risk Guard` ([`compliance_auditor.py`](backend/orchestrator/compliance_auditor.py)):** Audita a fidelidade factual aos saldos e bloqueia qualquer recomendação anti-regulatória (como sugerir atraso/inadimplência de folha ou promessa de retorno garantido). Se reprovado (`REJECTED`), aciona o loop automático de autocorreção (até `MAX_AUDITOR_RETRIES`).
6. **Estágio 4 — Adaptação de Perfil & Telemetria ([`persona_adapter.py`](backend/orchestrator/persona_adapter.py)):** Formata o parecer para o perfil ativo (`Modo Executivo / Didático` ou `Modo Técnico / CFO`) sem tocar nos números homologados e anexa o selo `TelemetryStamp` renderizado no rodapé da mensagem (exibindo `🛡️ MCP: Plaid + Pluggy | Anexo Auditado: OK | Compliance Guard: APPROVED`).

### 4.2. Por que o Saldo de Cartões de Crédito Aparece Positivo na Plaid (e como o Backend Normaliza)
Uma dúvida clássica ao integrar dados bancários via MCP é observar no payload bruto da Plaid:
- `Plaid Credit Card (type: credit)`: `balances.current = 410.00 USD`
- `Plaid Business Credit Card (type: credit)`: `balances.current = 5020.00 USD`

**Explicação Contábil:**
1. **Magnitude por Natureza da Conta:** Na especificação da Plaid, o atributo `balances.current` informa o **valor absoluto da posição atual da conta dentro da sua natureza contábil**. Em contas de ativo (`type: depository`, como *Checking*, *Saving*, *CD* e *Money Market*), um número positivo representa **disponibilidade de caixa a favor da empresa**. Já em contas de passivo (`type: credit` e `type: loan`), o produto medido é o **saldo devedor utilizado** — logo, um número positivo (`+5.430,00 USD`) significa **dívida acumulada (passivo circulante exigível)** a ser quitada no vencimento.
2. **Inversão de Sinal nas Transações (`amount`):** Da mesma forma, no endpoint de transações da Plaid, `amount > 0` indica **saída de recursos (débito/compra)** e `amount < 0` indica **entrada/crédito**.
3. **Normalização Determinística em [`backend/mcp_clients/plaid_client.py`](backend/mcp_clients/plaid_client.py):**
   - Contas com `type in {"credit", "loan"}` recebem `is_liability = True` e impacto patrimonial negativo (`net_equity_impact_usd = -cur_usd`, `net_equity_impact_brl = -cur_brl`).
   - A **Liquidez Líquida Imediata (`R$ 334.380,15`)** é calculada de forma determinística subtraindo o passivo de cartões (`R$ 31.765,50`) da soma entre Caixa Operacional (`R$ 106.347,15`) e Reserva de Liquidez (`R$ 259.798,50`).
   - Transações com `plaid_raw_amount_usd >= 0` são marcadas como `cashflow_direction = "OUTFLOW"` e convertidas para fluxo de caixa negativo (`signed_amount_usd = -raw_amt` e `signed_amount_brl = round(signed_usd * 5.85, 2)`).

---

## 5. Decisões de Arquitetura (ADRs — Architecture Decision Records)

### ADR 01 — Separação Estrita entre Camada Determinística e Camada Agêntica
- **Contexto:** LLMs são excelentes para síntese estratégica e explicação contextual, mas não devem realizar somas contábeis brutas nem conversões cambiais em texto livre.
- **Decisão:** Toda agregação financeira (cálculo de `operating_cash_brl`, `liquidity_reserve_brl`, `corporate_card_debt_brl`, `net_liquidity_brl`, inversão de sinais e participação percentual por centro de custo) ocorre de forma **100% determinística em Python + Pydantic v2** ([`plaid_client.py`](backend/mcp_clients/plaid_client.py) e [`domain.py`](backend/schemas/domain.py)) antes de qualquer prompt ser montado.
- **Consequência:** Zero gasto de tokens para aritmética básica, zero erro de arredondamento e consistência exata entre os cards do painel lateral e as tabelas do chat.

### ADR 02 — Orquestração Nativa em Python (`asyncio` + `Pydantic`) vs. Frameworks Opacos
- **Contexto:** Frameworks multiagentes pesados introduzem abstrações opacas, dificultam auditoria linha a linha e frequentemente sofrem com mutação acidental de contexto compartilhado.
- **Decisão:** Implementamos o orquestrador diretamente com `asyncio.TaskGroup` e modelos Pydantic imutáveis (`ConfigDict(frozen=True)` no [`SessionState`](backend/schemas/session.py)).
- **Consequência:** Controle total sobre timeouts, execução concorrente previsível das fontes MCP, tipagem estática ponta a ponta e garantia matemática de que nenhum agente intermediário pode adulterar os saldos originais da sessão.

### ADR 03 — Defense-in-Depth Pré-Push (`DeterministicGuard` + `Compliance & Risk Guard`)
- **Contexto:** Sistemas financeiros exigem proteção em camadas contra alucinação numérica (*Lost in the Middle*), *Prompt Injection* e vazamento acidental de tokens ou dados entre sessões.
- **Decisão:** Nenhuma resposta é enviada ao frontend sem antes atravessar duas barreiras independentes no Loop 2:
  1. [`DeterministicGuard`](backend/orchestrator/deterministic_guard.py) (Python puro): valida `session_id`, bloqueia padrões regex de credenciais e impõe limite máximo plausível em BRL.
  2. [`ComplianceAuditorAgent`](backend/orchestrator/compliance_auditor.py) (`Compliance & Risk Guard`): valida alinhamento factual e proíbe sugestões de inadimplência ou promessa de lucro garantido, emitindo veredito auditável (`APPROVED` / `REJECTED`).
- **Consequência:** Rastreabilidade explícita comprovada pelo selo `TelemetryStamp` exibido em cada resposta na interface.

### ADR 04 — Arquitetura Backend-for-Frontend / Etapa 2 (Zero Key Exposure)
- **Contexto:** Aplicações criadas apenas no cliente expõem chaves ou dependem de mocks estáticos inseguros para produção.
- **Decisão:** Implementamos a **Etapa 2 completa da especificação**: o frontend React ([`frontend/src/services/api.ts`](frontend/src/services/api.ts)) comunica-se exclusivamente com a API FastAPI (`/api/...`). Todas as credenciais (`PLAID_CLIENT_ID`, `PLAID_SECRET`, `GEMINI_API_KEY`, `OPENAI_API_KEY`) residem apenas no servidor, encapsuladas como `SecretStr` em [`backend/core/config.py`](backend/core/config.py) e protegidas por [`SecretRedactionFilter`](backend/core/logging.py) nos logs.
- **Consequência:** Zero exposição de segredos no bundle JavaScript, nas requisições do navegador ou no histórico do Git.

---

## 6. Como Configurar os Servidores MCP (Pluggy & Plaid)

Você pode conectar os dois servidores MCP diretamente no seu ambiente de agente (Antigravity, Codex, Claude Desktop, Cursor) usando o template [`mcp_config.json.example`](mcp_config.json.example) e a skill reutilizável documentada em [`skills/financial-mcp-setup/SKILL.md`](skills/financial-mcp-setup/SKILL.md).

### Passo 1: Instalar o `uv` (fornece o executável `uvx` para servidores STDIO)
```powershell
# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"

# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### Passo 2: Obter as Chaves de Sandbox da Plaid
1. Crie uma conta gratuita em [dashboard.plaid.com](https://dashboard.plaid.com).
2. Acesse **Developers -> Keys** e copie o seu `client_id` e a chave **Sandbox** `secret`.

### Passo 3: Configurar `mcp_config.json`
Copie [`mcp_config.json.example`](mcp_config.json.example) para o arquivo local `mcp_config.json` (já protegido pelo [`.gitignore`](.gitignore)):

```json
{
  "mcpServers": {
    "pluggy": {
      "url": "https://mcp.pluggy.ai/mcp"
    },
    "plaid": {
      "command": "uvx",
      "args": ["mcp-server-plaid"],
      "env": {
        "PLAID_CLIENT_ID": "SEU_PLAID_CLIENT_ID_SANDBOX",
        "PLAID_SECRET": "SEU_PLAID_SECRET_SANDBOX",
        "PLAID_ENV": "sandbox"
      }
    }
  }
}
```
- **Pluggy MCP (`https://mcp.pluggy.ai/mcp`):** Servidor **Streamable HTTP** público (não requer chave de API para consultar documentação, guias de Open Finance Brasil, recipes e changelog).
- **Plaid MCP (`mcp-server-plaid`):** Servidor **STDIO** iniciado via `uvx` com as variáveis de ambiente isoladas no processo local.

---

## 7. Evidências MCP: Pluggy Open Finance & As 3 Tabelas de Gasto da Plaid

Os payloads completos extraídos durante a execução real dos servidores MCP encontram-se versionados e higienizados em [`docs/assets/`](docs/assets/).

### 7.1. Conceito de `Item` e `Connector` no Open Finance Brasil (via Pluggy MCP)
Consulta executada na ferramenta `query` do servidor `https://mcp.pluggy.ai/mcp` (payload salvo em [`docs/assets/pluggy_item_connector_mcp_response.json`](docs/assets/pluggy_item_connector_mcp_response.json)):

- **`Item`:** Representação consolidada da conexão autorizada de um usuário com uma Instituição Financeira (FI). Ao ser criado mediante consentimento, o `Item` sincroniza automaticamente os produtos habilitados (`accounts`, `transactions`, `credit_cards`, `investments`) e mantém o ciclo de vida das atualizações e webhooks.
- **`Connector`:** Interface padronizada que implementa a comunicação com uma instituição específica. No **Open Finance Brasil**, os conectores regulados possuem **`ID >= 600`** e operam sob o fluxo de consentimento e segurança FAPI/OAuth exigido pelo Banco Central.
- **Fontes Oficiais Retornadas pelo MCP da Pluggy:**
  1. [Conectores Open Finance (`/pt/docs/open-finance/overview`)](https://docs.pluggy.ai/pt/docs/open-finance/overview)
  2. [Criando um Item (`/pt/docs/open-finance/creating-item`)](https://docs.pluggy.ai/pt/docs/open-finance/creating-item)
  3. [Consentimento de Open Finance (`/en/docs`)](https://docs.pluggy.ai/en/docs)
  4. [Documentação do Item (`/pt/docs/connections/item`)](https://docs.pluggy.ai/pt/docs/connections/item)
  5. [Sincronização de Dados: Atualizar um Item (`/pt/docs/integration-checklist/data-sync`)](https://docs.pluggy.ai/pt/docs/integration-checklist/data-sync)

---

### 7.2. As 3 Tabelas de Padrões de Gasto — Plaid Sandbox (`ins_109508`)

> **Parâmetros de Normalização:** Instituição `ins_109508` • **14 Contas** e **48 Transações (90 dias)** • Convenção Plaid invertida (`amount > 0` = Saída Operacional) • **Cotação Declarada:** `1 USD = R$ 5,85` (*PTAX Referencial Demonstrativa*) • **Total de Saídas:** `US$ 33.448,38 (R$ 195.673,02)`.

#### Tabela 1: Distribuição de Despesas por Centro de Custo / Categoria
| Categoria Plaid | Centro de Custo Corporativo | Qtd Transações | Total (USD) | Total (BRL) | % do Orçamento |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`TRANSFER_OUT`** | Folha de Pagamento & Transferências | 6 | US$ 20.550,00 | R$ 120.217,50 | 61,4% |
| **`LOAN_PAYMENTS`** | Serviço da Dívida & Quitações | 6 | US$ 6.310,50 | R$ 36.916,42 | 18,9% |
| **`FOOD_AND_DRINK`** | Alimentação & Representação Comercial | 9 | US$ 1.548,99 | R$ 9.061,59 | 4,6% |
| **`TRANSPORTATION`** | Transporte Urbano & Logística | 9 | US$ 1.535,19 | R$ 8.980,86 | 4,6% |
| **`TRAVEL`** | Viagens Corporativas & Expansão | 3 | US$ 1.500,00 | R$ 8.775,00 | 4,5% |
| **`RENT_AND_UTILITIES`** | Infraestrutura & Instalações | 3 | US$ 1.500,00 | R$ 8.775,00 | 4,5% |
| **`GENERAL_MERCHANDISE`** | Suprimentos & Despesas Gerais | 3 | US$ 268,20 | R$ 1.568,97 | 0,8% |
| **`PERSONAL_CARE`** | Benefícios & Cuidados Operacionais | 3 | US$ 235,50 | R$ 1.377,67 | 0,7% |

#### Tabela 2: Top 7 Estabelecimentos e Fornecedores por Volume de Gasto
| Estabelecimento / Fornecedor | Qtd Transações | Total (USD) | Total (BRL) | Classificação de Impacto no Caixa |
| :--- | :---: | :---: | :---: | :--- |
| **`ACH Electronic CreditGUSTO PAY 123456`** | 3 | US$ 17.550,00 | R$ 102.667,50 | Folha Salarial PJ (Compromisso Inviolável) |
| **`AUTOMATIC PAYMENT - THANK`** | 3 | US$ 6.235,50 | R$ 36.477,67 | Liquidação de Faturas / Empréstimos |
| **`CD DEPOSIT .INITIAL.`** | 3 | US$ 3.000,00 | R$ 17.550,00 | Aporte Programado em Renda Fixa (CD) |
| **`United Airlines`** | 3 | US$ 1.500,00 | R$ 8.775,00 | Viagens Aéreas (Alvo de Otimização CAPEX) |
| **`Tectra Inc`** | 3 | US$ 1.500,00 | R$ 8.775,00 | Consultoria & TI (Alvo de Renegociação) |
| **`KFC`** | 3 | US$ 1.500,00 | R$ 8.775,00 | Alimentação & Diárias Comerciais |
| **`Madison Bicycle Center`** | 3 | US$ 1.500,00 | R$ 8.775,00 | Manutenção & Despesas Gerais |

#### Tabela 3: Padrões de Recorrência e Frequência Detectados (90 dias)
| Estabelecimento Recorrente | Frequência (90d) | Ticket Médio (USD) | Ticket Médio (BRL) | Natureza de Tesouraria |
| :--- | :---: | :---: | :---: | :--- |
| **`ACH Electronic CreditGUSTO PAY 123456`** | 3x (Mensal) | US$ 5.850,00 | R$ 34.222,50 | OPEX Fixo / Folha de Pagamento |
| **`AUTOMATIC PAYMENT - THANK`** | 3x (Mensal) | US$ 2.078,50 | R$ 12.159,22 | Amortização Mensal de Passivo |
| **`CD DEPOSIT .INITIAL.`** | 3x (Mensal) | US$ 1.000,00 | R$ 5.850,00 | Acúmulo Sistemático de Reserva |
| **`United Airlines`** | 3x (Mensal) | US$ 500,00 | R$ 2.925,00 | OPEX Variável / Passagens Aéreas |
| **`Tectra Inc`** | 3x (Mensal) | US$ 500,00 | R$ 2.925,00 | Contrato Recorrente de Serviços |
| **`Uber`** | 6x (Quinzenal) | US$ 5,86 | R$ 34,31 | Deslocamento Urbano Recorrente |
| **`Starbucks`** | 3x (Mensal) | US$ 4,33 | R$ 25,33 | Despesas Miúdas / Reembolso |

---

## 8. Evoluções Implementadas (Além do Escopo Base do Desafio)

Todas as *"Ideias para Evoluir"* sugeridas no guia do Bootcamp Bradesco foram implementadas e expandidas:

- [x] **Análise Multidimensional por Centro de Custo, Período e Conta:** Mapeamento automático das categorias da Plaid para centros de custo corporativos e consolidação das 14 contas em *buckets* patrimoniais (`OPERATING_CASH`, `LIQUIDITY_RESERVE`, `CORPORATE_CREDIT_LIABILITY`, `INVESTMENT_ALLOCATION`, `LOAN_FACILITY`).
- [x] **Conversão Cambial Declarada (`USD -> BRL`):** Exibição dupla em Dólar e Reais em todos os cards, tabelas e respostas, com taxa e fonte explícitas (`1 USD = R$ 5,85`).
- [x] **Configuração MCP Empacotada como Skill de Agente:** Criada a skill [`skills/financial-mcp-setup/SKILL.md`](skills/financial-mcp-setup/SKILL.md) com procedimentos de instalação, regras contábeis e checklist de segurança.
- [x] **Vigilância Assíncrona e Alertas Proativos (Loop 1):** Em vez de esperar passivamente por perguntas, o [`MarketWatcherEngine`](backend/workers/market_watcher.py) gera relatórios JSON e alertas interativos na interface que iniciam conversas contextualizadas com 1 clique.
- [x] **Etapa 2 de Segurança (Backend Python FastAPI com Chaves Isoladas):** Credenciais 100% no servidor (`SecretStr`) + esteira Pré-Push com `DeterministicGuard`, `Compliance & Risk Guard` e `PersonaAdapter` (`Modo Executivo / Didático` vs. `Modo Técnico / CFO`).
- [x] **Suporte Multimodal via Botão `+` (`44×44px`), Simulador 1-Clique & Input Expansível (4 Linhas):** Anexo e preview de documentos (`.pdf`, `.csv`, `.txt`, `.json`), fotos (`.png`, `.jpg`, `.jpeg`, `.webp`) e vídeos curtos (`.mp4`, `.webm` até 10MB), botão de teste rápido `"📎 Simular Anexo (Proposta Centrífuga.pdf)"`, `<textarea>` expansível até 4 linhas com barra de rolagem lateral e validação de extensões/tamanho no `DeterministicGuard` (`Anexo Auditado: OK`).
- [x] **Histórico de Consultas & 6 Auditorias Recentes (Estilo Gemini Sidebar / Drawer):** Barra lateral recolhível no Desktop e gaveta no Mobile com 6 sessões realistas pré-populadas (`United Airlines`, `KFC vs. Starbucks`, `Tectra Inc Zombie Spend`, `Uber vs. Madison Bicycle`, `Sazonalidade Folha Gusto Pay` e `CAPEX Centrífuga R$ 20k`), incluindo injeção do histórico no payload (`history_context`) para continuidade coerente da conversa.
- [x] **Onboarding Animado (Tour Guiado de 5 Passos c/ Posicionamento Inteligente + Sub-Tours + Tooltips `?`):** Botão `"❓ Tour Guiado"` no header com spotlight animado (`ring`), reposicionamento automático do card explicativo para o topo da tela quando o elemento destacado fica na parte inferior (como o botão `+` multimodal e o input), sub-tours contextuais dentro de cada drawer/modal aberto e ícones `?` (`ContextualHelpTooltip`) indicando a origem exata de cada dado MCP.
- [x] **Interface Mobile-First & Desktop Grid:** Ergonomia projetada para telas móveis (`412×915`) com gavetas expansíveis e grid executivo no desktop (`1440×900`).

---

## 9. Estrutura Real do Repositório

```text
financial-agent-mcp/
├── .env.example                                       # Template público de variáveis de ambiente (sem chaves reais)
├── .gitignore                                         # Proteção estrita contra commit de .env, tokens e caches
├── Dockerfile                                         # Build multi-stage na raiz (Node 20 + Python 3.12-slim) para Render/Cloud
├── README.md                                          # Documentação principal de portfólio, ADRs e OpenSpec
├── docker-compose.yml                                 # Orquestração em container do servidor unificado
├── mcp_config.json.example                            # Template de configuração MCP (Pluggy HTTP + Plaid STDIO)
│
├── backend/
│   ├── Dockerfile                                     # Build multi-stage (Node 20 frontend + Python 3.12-slim c/ uv/uvx)
│   ├── pyproject.toml                                 # Dependências Python, configuração Pytest e Ruff
│   ├── main.py                                        # Aplicação FastAPI + servidor estático do build React e diagnóstico SPA
│   ├── core/
│   │   ├── config.py                                  # Settings tipado com Pydantic SecretStr
│   │   ├── llm_client.py                              # Gateway assíncrono multi-provedor (Gemini / OpenAI / Fallback)
│   │   └── logging.py                                 # Logger estruturado com SecretRedactionFilter
│   ├── schemas/
│   │   ├── domain.py                                  # Contratos NormalizedAccount, NormalizedTransaction e KPIs
│   │   ├── intelligence.py                            # Contratos do Loop 1 (Relatórios e ProactiveAlertsFeed)
│   │   ├── session.py                                 # Contrato SessionState imutável (frozen=True)
│   │   └── audit.py                                   # Contratos ChatAttachmentPayload, DeterministicGuardResult e TelemetryStamp
│   ├── mcp_clients/
│   │   ├── plaid_client.py                            # Conector Plaid Sandbox + normalizador contábil USD->BRL
│   │   └── pluggy_client.py                           # Conector Pluggy MCP (Streamable HTTP + cache verificado)
│   ├── workers/
│   │   ├── market_watcher.py                          # Motor assíncrono do Loop 1 (Câmbio, Liquidez e CAPEX)
│   │   └── agents/
│   │       ├── macro_agent.py                         # Agente Macro & Geopolítica
│   │       ├── sector_agent.py                        # Agente Setorial & Suporte de Liquidação
│   │       └── sentiment_agent.py                     # Agente de Sentimento de Canais Financeiros
│   ├── orchestrator/
│   │   ├── pipeline.py                                # Coordenador do Loop 2, montagem do SessionState e auditoria multimodal
│   │   ├── attachment_extractor.py                    # Extrator multimodal (.pdf, .csv, .txt, .json, imagens e vídeos <= 10MB)
│   │   ├── cfo_strategist.py                          # Estágio 1: Agente CFO & Estrategista (LLM)
│   │   ├── deterministic_reasoner.py                  # Motor determinístico de tabelas, histórico contextual e anexos multimodais
│   │   ├── deterministic_guard.py                     # Estágio 2 (Barreira 1): Gatekeeper Python + Regex Anti-Leak + Validador de Anexo
│   │   ├── compliance_auditor.py                      # Estágio 3 (Barreira 2): Compliance & Risk Guard
│   │   └── persona_adapter.py                         # Estágio 4: Adaptador de Perfil (Executivo vs. Técnico/CFO)
│   ├── api/routes/
│   │   ├── intelligence.py                            # GET /api/intelligence/dashboard & POST /api/intelligence/run-cycle
│   │   ├── chat.py                                    # POST /api/v1/chat (suporte a texto, history_context e attachment multimodal)
│   │   ├── treasury.py                                # GET /api/v1/treasury/{overview,accounts,transactions}
│   │   ├── alerts.py                                  # GET /api/v1/alerts & POST /api/v1/alerts/run-cycle
│   │   └── mcp_status.py                              # GET /api/v1/mcp/{status,explain-open-finance}
│   └── tests/
│       ├── test_deterministic_guard.py                # Testes de bloqueio de token leak, isolamento de sessão e allowlist multimodal
│       ├── test_plaid_normalization.py                # Testes de inversão de sinal contábil e câmbio USD->BRL
│       └── test_pipeline_integration.py               # Testes de integração ponta a ponta (Loop 2, history_context e anexo multimodal)
│
├── frontend/
│   ├── package.json                                   # React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
│   ├── vite.config.ts                                 # Configuração Vite com proxy /api para FastAPI (:8000)
│   └── src/
│       ├── App.tsx                                    # Shell responsivo (Sidebar Histórico + Tour Guiado + Bottom Sheet + Desktop Grid)
│       ├── types/api.ts                               # Interfaces TypeScript espelhadas nos schemas Pydantic (incluindo Multimodal & Histórico)
│       ├── services/api.ts                            # Cliente HTTP tipado (Zero Key Exposure)
│       ├── data/
│       │   └── auditHistorySessions.ts                # As 6 sessões de auditoria pré-populadas com sugestões de continuidade
│       └── components/
│           ├── AuditHistorySidebar.tsx                # Barra lateral recolhível (Desktop) e Drawer (Mobile) do Histórico de Consultas
│           ├── GuidedTourModal.tsx                    # Tour Guiado de 5 passos (c/ posicionamento anti-colisão) + Sub-Tours de telas
│           ├── ContextualHelpTooltip.tsx              # Ícones '?' contextuais com explicação de 2 linhas e origem dos dados MCP
│           ├── SandboxBanner.tsx                      # Banner de transparência Plaid Sandbox + cotação declarada
│           ├── ExecutivePanel.tsx                     # Accordions de Caixa, Câmbio/CD, Centros de Custo e Loop 1
│           ├── CfoChatPanel.tsx                       # Chat CFO com botão '+' Multimodal, preview, textarea 4 linhas e Selo Compliance
│           ├── NotificationCenter.tsx                 # Painel de alertas proativos do Loop 1
│           └── TreasuryDashboard.tsx                  # Cards determinísticos de KPIs de tesouraria
│
├── data/
│   ├── market_intelligence.json                       # Relatórios JSON consolidados pelo Loop 1
│   └── proactive_alerts.json                          # Alertas proativos gerados pelos agentes de vigilância
│
├── skills/
│   └── financial-mcp-setup/
│       └── SKILL.md                                   # Skill reutilizável para setup de servidores MCP financeiros
│
└── docs/
    ├── architecture/
    │   ├── openspec.md                                # Especificação formal OpenSpec do sistema
    │   └── mcp-data-flow.md                           # Rastreamento ponta a ponta da requisição até o MCP
    ├── assets/
    │   ├── evidencias_fase2_mcp.md                    # Relatório técnico das consultas MCP (Fase 2)
    │   ├── plaid_sandbox_data.json                    # Payload das 14 contas e 48 transações (sem tokens)
    │   ├── plaid_spending_patterns_tables.md          # Tabelas analíticas extraídas do Sandbox ins_109508
    │   ├── pluggy_item_connector_mcp_response.json    # Resposta oficial da ferramenta query do Pluggy MCP
    │   └── pluggy_search_docs_response.json           # Excertos ranqueados da documentação Pluggy via MCP
    └── screenshots/
        ├── 01-desktop-dashboard-chat.png              # Print Desktop 1440x900: Dashboard + Simulação CAPEX R$ 20k
        ├── 02-tabelas-padroes-gasto.png               # Print Desktop 1440x900: 3 Tabelas de Padrões de Gasto
        ├── 03-central-alertas-loop1.png               # Print 1440x900: Central de Alertas Proativos (Loop 1)
        └── 04-mobile-first-view.png                   # Print Mobile 412x915: Pílulas Expansíveis + Passivo Cartão
```

---

## 10. Guia de Instalação e Execução Local

### 1. Clonar o Repositório e Configurar o `.env`
```bash
git clone https://github.com/Adam-Moller/financial-agent-mcp.git
cd financial-agent-mcp
cp .env.example .env
```
*(Opcional: preencha `PLAID_CLIENT_ID`, `PLAID_SECRET` de Sandbox e `GEMINI_API_KEY` ou `OPENAI_API_KEY` no seu `.env` local. O sistema já conta com fallback determinístico completo alimentado pelos payloads verificados em `docs/assets/` para execução imediata).*

### 2. Instalar Dependências e Iniciar o Servidor Unificado (FastAPI + React)
```powershell
# Criar e ativar o ambiente virtual Python 3.11+
python -m venv .venv
# Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

# Instalar dependências do backend
pip install -e ./backend

# Iniciar o servidor na porta 8000
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```
Abra o navegador em **`http://localhost:8000`** para acessar a interface completa (e **`http://localhost:8000/docs`** para explorar o Swagger/OpenAPI interativo).

### 3. (Opcional) Desenvolvimento Frontend com Hot-Reload ou Docker Compose
```bash
# Modo desenvolvimento do frontend Vite (porta 5173 com proxy para :8000)
cd frontend
npm install
npm run dev

# Ou via Docker Compose na raiz do projeto
docker compose up --build
```

### 4. Executar a Suíte de Testes Automatizados
```powershell
pytest backend/tests/
```

---

## 11. Especificação Arquitetural & Engenharia de Prompt (OpenSpec Master Prompt)

Para demonstrar como conduzir a geração estruturada de sistemas críticos seguindo o paradigma de **Spec-Driven Development (SDD)**, consolidamos abaixo o contrato único de engenharia (**OpenSpec Master Prompt**) que sintetiza toda a arquitetura, invariantes contábeis, guardrails e requisitos de UX da aplicação.

<details>
<summary><strong>📄 Clique para expandir o Master Prompt Completo (Formato OpenSpec)</strong></summary>

```markdown
# ROLE & CONTEXT
Atue como um Principal FinTech Systems Architect e Staff Full-Stack Engineer. Construa o **Apex Treasury & Wealth Copilot**, uma aplicação web full-stack de produção (FastAPI + React/TypeScript/Tailwind v4) para Inteligência de Tesouraria PJ, Auditoria de Gastos e Alocação de Capital, integrada a servidores Model Context Protocol (MCP).

# 1. FONTES DE DADOS MCP & INVARIANTES CONTÁBEIS (MANDATÓRIO)
- **Plaid MCP (`mcp-server-plaid` via STDIO / `uvx`):** Conecte-se ao Sandbox (`ins_109508`, 14 contas e 48 transações).
  - *Regra Contábil 1 (Passivos):* Contas `credit` e `loan` têm saldo positivo na API representando dívida exigível. Converta para `is_liability = True` com impacto patrimonial negativo no cálculo da Liquidez Líquida Imediata.
  - *Regra Contábil 2 (Fluxo de Caixa):* Na Plaid, `amount > 0` indica saída. Inverta para fluxo negativo (`OUTFLOW`) e classifique automaticamente em centros de custo corporativos.
  - *Regra Cambial:* Converta USD -> BRL usando cotação declarada explícita (`1 USD = R$ 5,85`) e retorne valores duplos (`USD` e `BRL`) em todos os payloads.
- **Pluggy MCP (`https://mcp.pluggy.ai/mcp` via Streamable HTTP):** Consulte documentação oficial do Open Finance Brasil (`Item`, `Connector` com `ID >= 600`, fluxo FAPI/OAuth) exigindo citação de URLs oficiais.
- **Fallback Determinístico:** Caso credenciais externas estejam ausentes no ambiente de avaliação, carregue os payloads higienizados em `docs/assets/` preservando exatamente o mesmo contrato Pydantic.

# 2. ARQUITETURA DUAL-LOOP (CQRS / EVENT-DRIVEN)
- **Loop 1 (Vigilância Assíncrona - `backend/workers/`):** Worker em background gerando relatórios de câmbio (`USD/BRL`), liquidez (`CD DEPOSIT` / `Money Market`), centros de custo/CAPEX e alertas proativos em JSON (`data/market_intelligence.json`, `data/proactive_alerts.json`).
- **Loop 2 (Esteira Síncrona Auditada - `backend/orchestrator/`):**
  1. **Montagem Imutável:** Use `asyncio.TaskGroup` para coletar dados Plaid + Pluggy + Loop 1 e congele tudo em `SessionState(frozen=True)`.
  2. **Raciocínio & Multimodalidade:** O Agente CFO (`CFOStrategistAgent` + `DeterministicFinancialReasoner`) cruza `history_context` e anexos enviados (`.pdf`, `.csv`, `.txt`, `.json`, `.png`, `.jpg`, `.mp4` <= 10MB).
  3. **Barreira Determinística (`DeterministicGuard`):** Código Python puro valida isolamento de `session_id`, impõe teto numérico plausível em BRL, aplica regex anti-vazamento de segredos (`sk-*`, `AIza*`, `access-sandbox-*`) e bloqueia extensões executáveis (`.exe`, `.bat`, `.ps1`, `.sh`, `.js`).
  4. **Barreira Semântica (`Compliance & Risk Guard`):** Audita fidelidade numérica ao `SessionState` e proíbe recomendações anti-regulatórias (ex.: atraso de folha salarial ou retorno garantido), acionando loop de autocorreção se `REJECTED`.
  5. **Adaptação de Persona & Telemetria:** Formate para `Modo Executivo / Didático` ou `Modo Técnico / CFO` e anexe `TelemetryStamp` (`🛡️ MCP: Plaid + Pluggy | Gatekeeper Python: OK | Compliance Guard: APPROVED`).

# 3. UX MOBILE-FIRST, MULTIMODALIDADE & ONBOARDING
- **Layout Dual:** Grid executivo no Desktop (`1440×900`) e Bottom Sheet + pílulas ergonômicas no Mobile (`412×915`).
- **Histórico de Consultas (`AuditHistorySidebar`):** Sidebar recolhível (Desktop) / Drawer (Mobile) pré-populada com 6 sessões realistas de auditoria (`United Airlines`, `KFC vs. Starbucks`, `Tectra Inc Zombie Spend`, `Uber vs. Madison Bicycle`, `Sazonalidade Gusto Pay`, `CAPEX Centrífuga R$ 20k`), injetando `history_context` ao continuar a conversa.
- **Chat Multimodal (`CfoChatPanel`):** Botão `+` (`44×44px`), card de preview removível, botão rápido `"📎 Simular Anexo (Proposta Centrífuga.pdf)"` e `<textarea>` auto-expansível até 4 linhas.
- **Onboarding & Transparência:** Banner permanente informando dados fictícios de Sandbox, Tour Guiado animado de 5 passos com posicionamento anti-colisão + sub-tours, e tooltips `?` explicando a origem MCP de cada métrica.

# 4. RESTRIÇÕES NEGATIVAS (NON-NEGOTIABLES) & DEPLOY
- **Zero Key Exposure:** Nenhuma chave de API ou token pode existir no frontend; segredos encapsulados em `SecretStr` com redação automática nos logs (`SecretRedactionFilter`).
- **Zero Aritmética em LLM:** Todas as somas, percentuais e conversões cambiais devem ser calculados deterministicamente em Python/Pydantic antes do prompt.
- **Container Multi-Stage & SPA:** Crie `Dockerfile` multi-stage (`node:20-alpine` compilando `frontend/dist` + `python:3.12-slim` servindo FastAPI + arquivos estáticos na rota `/` sem conflitar com `/api/*` e `/docs`).
- **Critérios de Aceite:** Suíte `pytest` cobrindo normalização Plaid, guardrails determinísticos e pipeline multimodal.
```

</details>

### Por que este prompt foi estruturado assim? (Disclaimer de Engenharia de Prompt)

> **Nota de Transparência:** Na prática da engenharia de software assistida por IA, o sistema foi construído de forma **iterativa e incremental** — passando por validações de UX, auditoria visual em múltiplos viewports, endurecimento de guardrails e ajustes de deploy em container. Consolidar esse conhecimento em um único *Master Prompt* acima tem como objetivo documentar **como aplicar Engenharia de Prompt de nível arquitetural**, pelos seguintes motivos técnicos:

1. **Spec-Driven Development (OpenSpec) vs. *Prompts Ad-Hoc*:** Prompts genéricos como *"crie um dashboard financeiro com IA usando Plaid"* deixam o modelo livre para inventar estruturas acopladas, usar mocks inconsistentes e misturar regras de negócio dentro de componentes React. Estruturar o pedido como um **contrato de especificação** (fontes, schemas, invariantes e critérios de aceite) força o modelo a projetar fronteiras limpas desde o primeiro arquivo.
2. **Definição Explícita de Restrições Negativas (*Negative Constraints*):** Em sistemas financeiros, especificar o que o modelo **não deve fazer** (*"Zero Aritmética em LLM"*, *"Zero Key Exposure no frontend"*, *"Não sugerir inadimplência de folha"*) é tão importante quanto definir funcionalidades. Isso elimina diretamente classes inteiras de bugs de alucinação matemática e vulnerabilidades de segurança (OWASP / secrets leak).
3. **Separação Determinístico vs. Estocástico no Contrato:** Ao exigir no prompt que `accounts`, `transactions` e `KPIs` sejam agregados em Python puro (`Pydantic frozen=True`) antes de chegar ao agente LLM, evita-se que diferentes componentes (cards laterais vs. respostas do chat) exibam números divergentes.
4. **Invariantes Contábeis Pré-Ancoradas (*Domain Grounding*):** APIs bancárias têm armadilhas de domínio (como saldos positivos de cartão de crédito na Plaid representando dívida, e transações de saída com sinal positivo). Documentar essa regra no prompt impede interpretações contábeis invertidas que comprometeriam decisões de liquidez.
5. **UX, Onboarding e Deploy como Requisitos de Primeira Classe:** Incluir ergonomia Mobile-First (`44×44px`), multimodalidade segura, histórico contextual e build multi-stage Docker dentro da especificação inicial evita que interface e infraestrutura sejam tratadas como "remendos" posteriores.

---

## 12. Checklist Final de Governança e Entrega (Bootcamp Bradesco & Portfólio)

- [x] **Aplicação Publicada Online:** Disponível e acessível em **[https://financial-agent-mcp.onrender.com/](https://financial-agent-mcp.onrender.com/)**.
- [x] **Aviso de Dados Fictícios:** Visível tanto no topo deste `README.md` quanto no banner permanente da interface web (`SandboxBanner.tsx`).
- [x] **Zero Credenciais Versionadas:** `.env`, `mcp_config.json` e `.plaid_sandbox_token.json` estão bloqueados via [`.gitignore`](.gitignore); varredura completa confirma ausência de `PLAID_SECRET`, `access-sandbox-*` ou chaves de API no código e nos screenshots.
- [x] **Integridade de Caminhos:** 100% das pastas, arquivos, módulos Python, componentes React, screenshots e rotas REST citados neste documento existem no repositório e possuem conteúdo funcional.
- [x] **Repositório Público e Padronizado:** Publicado em [`https://github.com/Adam-Moller/financial-agent-mcp`](https://github.com/Adam-Moller/financial-agent-mcp) (nome em minúsculas, legível e sem acentos).
