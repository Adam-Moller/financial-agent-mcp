import { DollarSign, PiggyBank, CreditCard, Layers, TrendingUp } from "lucide-react";
import type { TreasuryKpiSummary } from "../types/api";

interface Props {
  kpis: TreasuryKpiSummary | null;
  loading: boolean;
}

export const TreasuryDashboard: React.FC<Props> = ({ kpis, loading }) => {
  if (loading || !kpis) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-slate-900/60 rounded-xl border border-slate-800/80" />
        ))}
      </div>
    );
  }

  const formatBRL = (val: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  const formatUSD = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Caixa Operacional */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Caixa Operacional</span>
            <div className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-slate-100">{formatBRL(kpis.operating_cash_brl)}</div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            {formatUSD(kpis.operating_cash_usd)}
          </div>
        </div>

        {/* Reserva de Liquidez */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Reserva de Liquidez</span>
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-emerald-400">{formatBRL(kpis.liquidity_reserve_brl)}</div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            {formatUSD(kpis.liquidity_reserve_usd)} (Money Market / CD)
          </div>
        </div>

        {/* Passivo em Cartões */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Passivo em Cartões</span>
            <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-rose-400">{formatBRL(kpis.corporate_card_debt_brl)}</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
            <span className="font-mono">{formatUSD(kpis.corporate_card_debt_usd)}</span>
            <span className="text-[10px] text-amber-400 font-medium">Passivo Exigível</span>
          </div>
        </div>

        {/* Liquidez Líquida */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Liquidez Imediata</span>
            <div className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-purple-300">{formatBRL(kpis.net_liquidity_brl)}</div>
          <div className="text-xs text-slate-400 mt-1 font-mono">
            {formatUSD(kpis.net_liquidity_usd)} (Ativos − Dívidas)
          </div>
        </div>
      </div>

      {/* Centros de Custo / Padrões de Gasto */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            Top Centros de Custo &amp; Padrões de Despesa (90 dias)
          </h3>
          <span className="text-xs text-slate-400">
            Total Saídas: <strong className="text-slate-200 font-mono">{formatBRL(kpis.total_30d_outflows_brl)}</strong>
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.cost_centers.slice(0, 4).map((cc, idx) => (
            <div key={idx} className="bg-slate-950/60 border border-slate-800/60 rounded-lg p-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-300 truncate" title={cc.cost_center}>
                  {cc.cost_center}
                </span>
                <span className="text-blue-400 font-bold">{cc.share_of_spend_pct}%</span>
              </div>
              <div className="text-sm font-bold text-slate-100">{formatBRL(cc.total_outflow_brl)}</div>
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                <span>{cc.transaction_count} lançamentos</span>
                <span className="font-mono">{formatUSD(cc.total_outflow_usd)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
