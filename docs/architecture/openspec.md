# OpenSpec — Apex Treasury & Wealth Copilot

## 1. Identificação do Sistema
- **Nome:** Apex Treasury & Wealth Copilot
- **Domínio:** Tesouraria Corporativa (PJ) & Gestão Patrimonial (Wealth) assistida por Multiagentes e MCP
- **Padrão Arquitetural:** Event-Driven Asynchronous Surveillance (Loop 1) + Synchronous Pre-Push Guardrailed MCP Orchestration (Loop 2)

## 2. Cenário de Uso ("Onde o Cliente Já Está")
Em vez de um chat bancário genérico isolado, o **Apex Treasury & Wealth Copilot** posiciona o banco diretamente dentro do **Cockpit de Decisão de Tesouraria e Alocação de Capital (CFO / Diretor Financeiro / Investidor)**. É exatamente no momento em que o gestor avalia uma compra de maquinário (CAPEX), audita cartões corporativos por centro de custo ou reage a um choque cambial/setorial que ele precisa cruzar **dados bancários reais via MCP** com **inteligência de mercado assíncrona** e **conformidade fiduciária auditada**.

## 3. Contratos dos Dois Loops Desacoplados
### Loop 1 — Vigilância Assíncrona (`backend/workers/market_watcher.py`)
- Execução contínua/sob demanda dos 3 motores de inteligência (`Agente de Câmbio & Macro`, `Agente de Alocação & Liquidez` e `Agente Auditor de Centros de Custo & CAPEX`), além de `SectorEquityAgent`, `SocialSentimentAgent` e `MacroGeopoliticsAgent`.
- Persistência atômica e tipada em `data/market_intelligence.json` e `data/proactive_alerts.json`.
- Emissão de alertas proativos acionáveis que pré-contextualizam o chat do CFO.

### Loop 2 — Atendimento Síncrono Auditado (`backend/orchestrator/`)
- Construção de `SessionState` imutável (`frozen=True`) por requisição cruzando:
  - `PlaidMcpClient` (STDIO `mcp-server-plaid` / Sandbox `ins_109508` com inversão contábil de sinais e conversão USD -> BRL declarada);
  - `PluggyMcpClient` (Streamable HTTP `https://mcp.pluggy.ai/mcp` para documentação regulatória e técnica de Open Finance Brasil);
  - `MarketIntelligenceReport` consolidado pelo Loop 1.
- Esteira Pré-Push de 4 estágios:
  1. `CFOStrategistAgent` & `DeterministicFinancialReasoner` (Raciocínio quantitativo e estratégico)
  2. `DeterministicGuard` (Isolamento de `session_id`, bloqueio regex de segredos e teto numérico)
  3. `ComplianceAuditorAgent` (`Compliance & Risk Guard` em JSON Mode com loop automático de autocorreção)
  4. `PersonaAdapterAgent` (`DIDATICO_EXECUTIVO` vs. `TECNICO_QUANT`)
