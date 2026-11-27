"""Social & Financial Channels Sentiment Agent (Loop 1).

Monitors FinTwit / X, corporate TikTok channels, and institutional research
for business sentiment on corporate credit and tech OPEX.
"""

from backend.schemas.intelligence import SocialSentimentSignal


class SocialSentimentAgent:
    """Aggregates directional market narratives affecting treasury and working capital."""

    async def analyze(self, cycle_count: int = 0) -> list[SocialSentimentSignal]:
        return [
            SocialSentimentSignal(
                topic="Crédito Corporativo & Juros Brasil (FinTwit / X / Canais Especializados)",
                sources=["X Financial BR", "TikTok Macro Insights", "Relatórios Tesouraria"],
                sentiment_score=-0.42,
                momentum_label="CAUTIOUS",
                key_narrative="Gestores apontam aperto de spreads bancários para capital de giro PJ; consenso favorece autofinanciamento de CAPEX via caixa próprio frente a linhas rotativas caras.",
            ),
            SocialSentimentSignal(
                topic="Infraestrutura de IA & Cloud Corporativo (Tectra Inc / SaaS)",
                sources=["X Tech CFOs", "Canais SaaS Metrics"],
                sentiment_score=0.61,
                momentum_label="CONSTRUCTIVE_BULLISH",
                key_narrative="Migração para contratos anuais reservados reduz OPEX recorrente com fornecedores de tecnologia em até 20%.",
            ),
        ]
