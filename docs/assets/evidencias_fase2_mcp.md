# Evidências de Execução dos Servidores MCP (Fase 2)

Este documento registra as evidências das consultas reais aos dois servidores Model Context Protocol (MCP) do projeto: **Pluggy Open Finance Brasil** e **Plaid Sandbox**.

---

## 1. Servidor MCP da Pluggy (`https://mcp.pluggy.ai/mcp` via Streamable HTTP)

### Consulta Realizada
- **Ferramenta Invocada:** `query`
- **Pergunta Enviada:** *"Explique o que é um Item e um Connector no ecossistema da Pluggy e no Open Finance brasileiro, citando as fontes oficiais da documentação."*
- **Idioma:** `pt`
- **Arquivo de Resposta Completa Salvo:** [`docs/assets/pluggy_item_connector_mcp_response.json`](pluggy_item_connector_mcp_response.json)

### Resposta Retornada pela Ferramenta MCP
> Um **Item** na Pluggy é uma representação dos dados financeiros de um usuário, coletando informações de uma Instituição Financeira (FI) de acordo com os produtos habilitados na assinatura da equipe. Quando um Item é criado, ele coleta automaticamente todos os produtos solicitados, armazenando essas informações no banco de dados da Pluggy. É possível personalizar quais produtos coletar ao criar um Item, utilizando o parâmetro `products` ou configurando no widget.
>
> Um **Connector** (ou Conector) refere-se a uma interface que permite a obtenção de dados de uma Instituição Financeira. No contexto do Open Finance brasileiro, os Conectores de Open Finance seguem o modelo de dados da Pluggy e permitem a recuperação de dados de forma semelhante aos Conectores habituais, mas com algumas diferenças em relação aos produtos que recuperam e às instituições que suportam. Os Conectores de Open Finance têm IDs que começam com 600 e superiores, e a utilização deles requer que o recurso esteja habilitado no plano do usuário.

### Fontes Citadas Oficialmente pela Ferramenta
1. [Conectores Open Finance](https://docs.pluggy.ai/pt/docs/open-finance/overview)
2. [Criando um Item](https://docs.pluggy.ai/pt/docs/open-finance/creating-item)
3. [Consentimento de Open Finance sem usar Pluggy Connect](https://docs.pluggy.ai/en/docs)
4. [Documentação do Item](https://docs.pluggy.ai/pt/docs/connections/item)
5. [Sincronização de dados: Atualizar um Item](https://docs.pluggy.ai/pt/docs/integration-checklist/data-sync)

---

## 2. Servidor MCP da Plaid (Sandbox `ins_109508`)

### Provisionamento e Dados Coletados
- **Instituição de Teste:** `ins_109508` (First Platypus Bank Sandbox)
- **Item ID Criado:** `V8k5wGVydkTe8dQxoAabSQGvnvqRqEI6ozbB5`
- **Contas Retornadas:** 14 contas (correntes, poupanças, CD, cartões de crédito e linhas de crédito corporativo)
- **Transações Retornadas (90 dias):** 48 transações
- **Arquivo de Dados Sintéticos Salvo (com segredos omitidos):** [`docs/assets/plaid_sandbox_data.json`](plaid_sandbox_data.json)

### Por que o Cartão Corporativo aparece como Dívida/Passivo?
Na convenção contábil adotada por APIs bancárias como a Plaid, uma conta do tipo `credit` (cartão de crédito) ou `loan` (empréstimo) tem saldo positivo para representar **passivo exigível (obrigações a pagar/dívida acumulada)**, enquanto depósitos em conta corrente/poupança representam **ativos líquidos**. Nosso normalizador no backend inverte o sinal no cálculo do patrimônio líquido corporativo (`net_equity_impact_brl = -balance_current_brl`).

---

## 3. As 3 Tabelas de Padrões de Gasto (Prontas para o README)

> **Cotação Declarada:** USD 1.00 = R$ 5,85 (PTAX Referencial Demonstrativa)  
> **Total de Saídas Analisadas (90 dias):** US$ 33.448,38 (R$ 195.673,02)

### Tabela 1: Distribuição de Despesas por Centro de Custo / Categoria
| Categoria / Centro de Custo | Qtd Transações | Total (USD) | Total (BRL) | % do Orçamento |
| :--- | :---: | :---: | :---: | :---: |
| **TRANSFER_OUT** | 6 | US$ 20.550,00 | R$ 120.217,50 | 61,4% |
| **LOAN_PAYMENTS** | 6 | US$ 6.310,50 | R$ 36.916,42 | 18,9% |
| **FOOD_AND_DRINK** | 9 | US$ 1.548,99 | R$ 9.061,59 | 4,6% |
| **TRANSPORTATION** | 9 | US$ 1.535,19 | R$ 8.980,86 | 4,6% |
| **TRAVEL** | 3 | US$ 1.500,00 | R$ 8.775,00 | 4,5% |
| **RENT_AND_UTILITIES** | 3 | US$ 1.500,00 | R$ 8.775,00 | 4,5% |
| **GENERAL_MERCHANDISE** | 3 | US$ 268,20 | R$ 1.568,97 | 0,8% |
| **PERSONAL_CARE** | 3 | US$ 235,50 | R$ 1.377,67 | 0,7% |

### Tabela 2: Top 7 Estabelecimentos por Volume de Gasto
| Estabelecimento / Fornecedor | Qtd Transações | Total (USD) | Total (BRL) | Impacto no Caixa |
| :--- | :---: | :---: | :---: | :---: |
| **ACH Electronic CreditGUSTO PAY 123456** | 3 | US$ 17.550,00 | R$ 102.667,50 | Saída Operacional / Folha |
| **AUTOMATIC PAYMENT - THANK** | 3 | US$ 6.235,50 | R$ 36.477,67 | Liquidação de Fatura |
| **CD DEPOSIT .INITIAL.** | 3 | US$ 3.000,00 | R$ 17.550,00 | Aporte em Renda Fixa |
| **United Airlines** | 3 | US$ 1.500,00 | R$ 8.775,00 | Viagens & Comercial |
| **Tectra Inc** | 3 | US$ 1.500,00 | R$ 8.775,00 | Serviços de Terceiros |
| **KFC** | 3 | US$ 1.500,00 | R$ 8.775,00 | Alimentação & Diárias |
| **Madison Bicycle Center** | 3 | US$ 1.500,00 | R$ 8.775,00 | Despesas Gerais |

### Tabela 3: Padrões de Recorrência e Frequência de Gastos
| Estabelecimento | Frequência Detectada | Valor Médio (USD) | Valor Médio (BRL) | Classificação de Tesouraria |
| :--- | :---: | :---: | :---: | :---: |
| **ACH Electronic CreditGUSTO PAY 123456** | 3x nos últimos 90d | US$ 5.850,00 | R$ 34.222,50 | Recorrente / Folha de Pagamento |
| **AUTOMATIC PAYMENT - THANK** | 3x nos últimos 90d | US$ 2.078,50 | R$ 12.159,22 | Recorrente / Quitação de Cartão |
| **CD DEPOSIT .INITIAL.** | 3x nos últimos 90d | US$ 1.000,00 | R$ 5.850,00 | Recorrente / Alocação em Aplicação |
| **United Airlines** | 3x nos últimos 90d | US$ 500,00 | R$ 2.925,00 | Recorrente / Passagens Aéreas |
| **Tectra Inc** | 3x nos últimos 90d | US$ 500,00 | R$ 2.925,00 | Recorrente / Consultoria |
| **Uber** | 6x nos últimos 90d | US$ 5,86 | R$ 34,31 | Recorrente / Transporte Urbano |
| **Starbucks** | 3x nos últimos 90d | US$ 4,33 | R$ 25,33 | Recorrente / Diárias de Café |
