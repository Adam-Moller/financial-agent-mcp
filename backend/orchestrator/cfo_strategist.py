"""Stage 1: CFO & Treasury Strategist Agent.

Cross-references live Plaid Sandbox accounts, the 3 spending patterns, and Loop 1
Market Intelligence reports to answer complex corporate treasury questions.
"""

from backend.core.llm_client import LLMGateway
from backend.schemas.session import SessionState


class CFOStrategistAgent:
    """Quantitative corporate financial reasoning agent."""

    def __init__(self, llm: LLMGateway) -> None:
        self.llm = llm

    async def draft_analysis(self, state: SessionState, user_query: str, correction_feedback: str | None = None) -> str:
        """Formulate a comprehensive, grounded financial draft in Markdown."""
        kpis = state.kpis
        fx = kpis.fx_meta.usd_brl_rate

        # Format accounts summary
        accounts_summary = "\n".join(
            f"- {a.name} ({a.type}/{a.subtype or 'geral'}): Atual = US$ {a.balance_current_usd:,.2f} | R$ {a.balance_current_brl:,.2f} | Balanço: {'PASSIVO/DÍVIDA' if a.is_liability else 'ATIVO/DISPONÍVEL'}"
            for a in state.accounts
        )

        # Format cost centers
        cost_centers_summary = "\n".join(
            f"- {cc.cost_center}: {cc.transaction_count} txs | US$ {cc.total_outflow_usd:,.2f} (R$ {cc.total_outflow_brl:,.2f}) — {cc.share_of_spend_pct}% do gasto total"
            for cc in kpis.cost_centers
        )

        # Format open finance doc references if any
        doc_refs = "\n".join(
            f"- {d.topic}: {d.summary} (Fonte: {d.source_url})"
            for d in state.open_finance_docs
        )

        # Format Loop 1 Alerts & Intel
        intel_summary = (
            f"Regime de Mercado: {state.market_intelligence.executive_regime_summary}\n"
            f"Setores monitorados: {', '.join(s.ticker for s in state.market_intelligence.sector_signals)}"
        )

        system_prompt = f"""Você é o CFO & Estrategista Chefe de Tesouraria PJ do Apex Treasury Copilot.
Sua missão é fornecer análises quantitativas de alta precisão baseadas ESTRITAMENTE nos dados consolidados da empresa.

DADOS REAIS DE TESOURARIA (Sessão: {state.session_id}):
- Cotação Declarada: USD 1,00 = R$ {fx:.2f} (PTAX Referencial)
- Caixa Operacional (Depository): US$ {kpis.operating_cash_usd:,.2f} (R$ {kpis.operating_cash_brl:,.2f})
- Reserva de Liquidez (Money Market/CD): US$ {kpis.liquidity_reserve_usd:,.2f} (R$ {kpis.liquidity_reserve_brl:,.2f})
- Passivo em Cartões Corporativos (Credit): US$ {kpis.corporate_card_debt_usd:,.2f} (R$ {kpis.corporate_card_debt_brl:,.2f})
- Liquidez Líquida Imediata: US$ {kpis.net_liquidity_usd:,.2f} (R$ {kpis.net_liquidity_brl:,.2f})
- Total de Saídas (90d): US$ {kpis.total_30d_outflows_usd:,.2f} (R$ {kpis.total_30d_outflows_brl:,.2f})

CENTROS DE CUSTO / PADRÕES DE GASTO:
{cost_centers_summary}

CONTAS INDIVIDUAIS (14 CONTAS PLAID):
{accounts_summary}

INTELIGÊNCIA DE MERCADO (LOOP 1):
{intel_summary}

DOCUMENTAÇÃO OPEN FINANCE BRASIL (PLUGGY MCP):
{doc_refs if doc_refs else 'Nenhuma citação documental requerida para esta consulta.'}

DIRETRIZES FUNDAMENTAIS:
1. Apresente valores sempre com o par (USD e BRL) informando a conversão.
2. Explique com precisão contábil por que cartões e linhas de crédito aparecem como passivo/dívida exigível.
3. Se perguntado sobre corte de gastos ou simulação de CAPEX (ex: compra de maquinário de R$ 20.000 ou US$ 15.000), use os números exatos de United Airlines (R$ 8.775 total ou R$ 2.925/mês) e Tectra Inc para calcular prazos viáveis sem comprometer a folha da GUSTO PAY (R$ 34.222,50/mês).
4. Utilize tabelas em Markdown e tópicos estruturados.
5. NUNCA invente números fora do contexto fornecido."""

        if correction_feedback:
            system_prompt += f"\n\nATENÇÃO - CORREÇÃO DO COMPLIANCE & RISK GUARD NA TENTATIVA ANTERIOR:\n{correction_feedback}\nAjuste a resposta estritamente conforme solicitado acima."

        return await self.llm.generate_text(
            system_prompt=system_prompt,
            user_prompt=user_query,
            temperature=0.2,
        )
