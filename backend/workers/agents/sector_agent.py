"""Sector & Equity Surveillance Agent (Loop 1).

Monitors industrial/commodity equities and corporate treasury assets
for support proximity and liquidation alert levels.
"""

from backend.schemas.intelligence import SectorSignal


class SectorEquityAgent:
    """Evaluates equity support levels and treasury reallocations."""

    async def analyze(self, cycle_count: int = 0) -> list[SectorSignal]:
        """Generate realistic surveillance signals grounded in the company's asset holdings."""
        # Realistic data cycling based on cycle
        vale_price = 56.40 - (cycle_count % 3) * 0.40
        vale_support = 55.80
        dist_vale = round(((vale_price - vale_support) / vale_support) * 100, 2)

        return [
            SectorSignal(
                ticker="VALE3",
                asset_name="Vale S.A. ON",
                sector="Mineração & Siderurgia",
                current_price=round(vale_price, 2),
                currency="BRL",
                liquidation_support_level=vale_support,
                distance_to_support_pct=dist_vale,
                trend_status="NEAR_LIQUIDATION_SUPPORT" if dist_vale < 2.0 else "NEUTRAL_CONSOLIDATION",
                recommended_treasury_action="Avaliar redução de exposição em ativos de risco e realocar para reserva de liquidez (CDI/CD).",
            ),
            SectorSignal(
                ticker="WEGE3",
                asset_name="WEG S.A. ON",
                sector="Bens de Capital & Motores Elétricos",
                current_price=54.90,
                currency="BRL",
                liquidation_support_level=48.20,
                distance_to_support_pct=13.9,
                trend_status="BULLISH_BREAKOUT",
                recommended_treasury_action="Manter posição; fornecedores de motores e transformadores indicam reajuste favorável aos produtores.",
            ),
        ]
