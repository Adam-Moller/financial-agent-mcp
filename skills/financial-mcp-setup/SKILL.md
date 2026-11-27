---
name: financial-mcp-setup
description: Guia reutilizável de Agente para configurar, validar e diagnosticar servidores MCP financeiros — Pluggy Open Finance Brasil (Streamable HTTP) e Plaid Sandbox (STDIO via uvx) — com governança estrita de segredos.
---

# Financial MCP Setup Skill (Pluggy + Plaid Sandbox)

Use esta skill sempre que precisar configurar, diagnosticar ou auditar conectores **Model Context Protocol (MCP)** para assistentes financeiros baseados em Open Finance Brasil (Pluggy) e dados bancários de laboratório (Plaid Sandbox).

## 1. Pré-Requisitos de Ambiente
1. **Python 3.11+** e gerenciador `uv` instalado (`uvx` disponível no `PATH`).
   - Windows (PowerShell): `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - macOS / Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
2. **Credenciais Plaid Sandbox**: obtidas gratuitamente em `https://dashboard.plaid.com` (`Developers -> Keys`):
   - `PLAID_CLIENT_ID`
   - `PLAID_SECRET` (exclusivamente a chave de **Sandbox**)
   - `PLAID_ENV=sandbox`

## 2. Configuração Padrão (`mcp_config.json`)
Copie `mcp_config.json.example` para o arquivo local de configuração MCP do agente (nunca versione `mcp_config.json` com chaves reais):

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
        "PLAID_CLIENT_ID": "<SEU_PLAID_CLIENT_ID_SANDBOX>",
        "PLAID_SECRET": "<SEU_PLAID_SECRET_SANDBOX>",
        "PLAID_ENV": "sandbox"
      }
    }
  }
}
```

## 3. Regras Contábeis e Regulatórias Obrigatórias
1. **Inversão de Sinal na Plaid**: Na API/MCP da Plaid, transações com `amount > 0` representam **saídas de caixa (débitos/despesas)** e `amount < 0` representam **entradas/estornos**. Em cartões de crédito (`type = credit`), `current` positivo representa **dívida acumulada (passivo)**. Sempre normalize antes de apresentar ao usuário.
2. **Conversão Cambial Declarada**: Os dados do Sandbox da Plaid são denominados em `USD`. Ao converter para `BRL`, declare explicitamente a taxa utilizada e a data/fonte de referência.
3. **Papel da Pluggy vs. Plaid**:
   - **Pluggy MCP (`https://mcp.pluggy.ai/mcp`)**: Fonte oficial de documentação técnica sobre o ecossistema brasileiro (`Connector`, `Item`, ciclo de consentimento Open Finance Brasil, FAPI/OAuth e Webhooks).
   - **Plaid MCP (`mcp-server-plaid`)**: Laboratório seguro de dados bancários sintéticos (instituição recomendada de teste: `ins_109508`).

## 4. Checklist de Verificação
- [ ] `.env` e `mcp_config.json` listados no `.gitignore` antes do primeiro `git commit`.
- [ ] Consulta ao servidor Pluggy MCP responde explicando `Item` e `Connector` com URLs oficiais da documentação.
- [ ] Criação de Item Sandbox na Plaid (`ins_109508`) retorna contas, saldos e transações sem expor `access_token` no frontend ou em logs.
