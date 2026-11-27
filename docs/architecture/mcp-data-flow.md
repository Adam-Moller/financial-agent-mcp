# Fluxo Ponta a Ponta de uma Pergunta Financeira via MCP

Este documento descreve o caminho completo de uma pergunta do usuário (ex.: *"Por que o saldo dos cartões de crédito aparece positivo na Plaid?"* ou *"Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?"*) desde a interface até os servidores MCP e de volta.

## 1. Recepção e Isolamento de Sessão (`POST /api/v1/chat`)
- O frontend envia `ChatRequest` contendo `session_id` (identificador único da sessão), `message`, `persona` (`DIDATICO_EXECUTIVO` ou `TECNICO_QUANT`) e opcionalmente `triggered_alert_id`.
- Nenhuma chave (`PLAID_SECRET`, `PLAID_CLIENT_ID` ou `API_KEY` de LLM) jamais trafega pelo navegador (Arquitetura Backend-for-Frontend / Etapa 2).

## 2. Montagem do `SessionState` Imutável (`CopilotOrchestrator`)
1. **Leitura Assíncrona de Inteligência (Loop 1):** Carrega e valida `data/market_intelligence.json` via Pydantic.
2. **Consulta Plaid MCP (`mcp-server-plaid` via STDIO / Sandbox `ins_109508`):**
   - Invoca as ferramentas de contas/saldos e transações do Item Sandbox (`ins_109508`).
   - **Normalização Contábil:** Na convenção nativa da Plaid, valores positivos em transações indicam saídas (`OUTFLOW`) e saldos positivos em contas `credit` representam dívida acumulada (passivo exigível). O normalizador inverte o sinal para o fluxo de caixa (`signed_amount_usd < 0` para despesas) e aplica a taxa declarada `USD -> BRL` (`1 USD = R$ 5,85`).
3. **Consulta Pluggy MCP (`https://mcp.pluggy.ai/mcp` via Streamable HTTP):**
   - Quando a pergunta envolve arquitetura ou regulação de Open Finance Brasil (`Item`, `Connector`, consentimento, segurança), busca trechos oficiais com URL de referência.
4. Todos os dados são congelados em `SessionState(frozen=True)`.

## 3. Esteira Pré-Push de Agentes e Guardrails
1. **`CFOStrategistAgent` / `DeterministicFinancialReasoner`:** Redige a análise técnica cruzando o `SessionState`.
2. **`DeterministicGuard` (Barreira 1 — Python + Pydantic):** Confere `session_id`, varre regex contra vazamento de credenciais/tokens e valida âncoras numéricas máximas.
3. **`ComplianceAuditorAgent` (Barreira 2 — `Compliance & Risk Guard` em JSON Mode):** Audita fidelidade estrita aos saldos do `SessionState` e conformidade regulatória. Se `REJECTED`, devolve `correction_instructions` ao CFO automaticamente (até `MAX_AUDITOR_RETRIES`).
4. **`PersonaAdapterAgent`:** Ajusta o registro linguístico ao perfil escolhido (`Executivo / Didático` vs. `Técnico / CFO`) preservando todos os números auditados e anexa o `TelemetryStamp`.
