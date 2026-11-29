import { useState, useEffect } from "react";
import {
  DollarSign,
  PiggyBank,
  Layers,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Bot,
  ArrowRight,
} from "lucide-react";
import type { IntelligenceDashboardResponse } from "../types/api";
import { ContextualHelpTooltip } from "./ContextualHelpTooltip";

interface Props {
  data: IntelligenceDashboardResponse | null;
  loading: boolean;
  onRunCycle: () => void;
  refreshing: boolean;
  onSendPromptToChat: (prompt: string) => void;
  activeDrawerSection?: string | null;
}

export const ExecutivePanel = ({
  data,
  loading,
  onRunCycle,
  refreshing,
  onSendPromptToChat,
  activeDrawerSection,
}: Props) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    cash: true,
    allocation: true,
    costCenters: false,
    reports: true,
  });

  useEffect(() => {
    if (activeDrawerSection) {
      setOpenSections((prev) => ({
        ...prev,
        [activeDrawerSection]: true,
      }));
    }
  }, [activeDrawerSection]);

  const toggle = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const formatBRL = (val: number | undefined) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val ?? 0);
  const formatUSD = (val: number | undefined) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val ?? 0);

  if (loading || !data) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-900/60 rounded-xl border border-slate-800" />
        ))}
      </div>
    );
  }

  const { kpis, cost_centers, intelligence } = data;
  const reports = intelligence?.reports ?? {};

  // Safe fallback defaults for reports to prevent runtime TypeErrors
  const macroReport = reports.macro_fx ?? {
    agent_name: "Agente de Câmbio & Macro",
    status: "ACTIVE_MONITORING",
    analysis: "Monitoramento contínuo da taxa cambial e passivos em moeda forte.",
  };

  const capexReport = reports.cost_centers_capex ?? {
    agent_name: "Agente Auditor de Centros de Custo & CAPEX",
    status: "ACTIVE_MONITORING",
    analysis: "Oportunidade de remanejamento de despesas não essenciais para viabilizar CAPEX operacional.",
  };

  return (
    <div className="space-y-3.5">
      {/* 1. Accordion: Caixa & Passivo */}
      <div
        data-tour-id="executive-panel-cash"
        className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition"
      >
        <div
          onClick={() => toggle("cash")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && toggle("cash")}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Caixa &amp; Passivo Corporativo
                </h3>
                <ContextualHelpTooltip topicKey="cash_liability_kpi" align="left" />
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                Líquido: {formatBRL(kpis.net_liquidity_brl)}
              </span>
            </div>
          </div>
          {openSections.cash ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {openSections.cash && (
          <div className="p-4 pt-1 border-t border-slate-800/60 space-y-3 text-xs bg-slate-950/40">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Caixa Operacional</span>
                <div className="text-sm font-bold text-slate-100">{formatBRL(kpis.operating_cash_brl)}</div>
                <div className="text-[10px] text-slate-500 font-mono">{formatUSD(kpis.operating_cash_usd)}</div>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Reserva Financeira</span>
                <div className="text-sm font-bold text-emerald-400">{formatBRL(kpis.liquidity_reserve_brl)}</div>
                <div className="text-[10px] text-slate-500 font-mono">{formatUSD(kpis.liquidity_reserve_usd)}</div>
              </div>
            </div>

            <div className="bg-rose-950/20 border border-rose-900/40 p-2.5 rounded-lg flex items-center justify-between">
              <div>
                <div className="text-[10px] text-rose-300 uppercase font-semibold">Passivo em Cartões</div>
                <div className="text-xs font-bold text-rose-400">{formatBRL(kpis.corporate_card_debt_brl)}</div>
                <div className="text-[10px] text-slate-400 font-mono">{formatUSD(kpis.corporate_card_debt_usd)} (Fatura Exigível)</div>
              </div>
              <button
                data-tour-id="btn-audit-card-debt"
                onClick={() =>
                  onSendPromptToChat(
                    "Por que a fatura do cartão corporativo de US$ 5.430 aparece como passivo e qual o impacto no patrimônio líquido da empresa?"
                  )
                }
                className="text-[10px] bg-slate-900 hover:bg-slate-800 text-rose-300 px-2 py-1 rounded border border-rose-800/40 transition flex items-center gap-1"
              >
                <span>Auditar</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Accordion: Câmbio & Ativos */}
      <div
        data-tour-id="executive-panel-allocation"
        className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition"
      >
        <div
          onClick={() => toggle("allocation")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && toggle("allocation")}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <PiggyBank className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Câmbio &amp; Alocação de Liquidez
                </h3>
                <ContextualHelpTooltip topicKey="fx_allocation_kpi" align="left" />
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                1 USD = R$ {kpis.fx_meta.usd_brl_rate.toFixed(2)}
              </span>
            </div>
          </div>
          {openSections.allocation ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {openSections.allocation && (
          <div className="p-4 pt-1 border-t border-slate-800/60 space-y-2.5 text-xs bg-slate-950/40">
            <div className="bg-slate-900/70 p-2.5 rounded-lg border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-medium">Aportes Recorrentes (CD DEPOSIT)</span>
                <span className="font-mono text-emerald-400 font-bold">R$ 5.850,00/mês</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                3 depósitos mensais de US$ 1.000,00 detectados, garantindo remuneração de liquidez.
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
              <span className="text-slate-400">Origem da Cotação:</span>
              <span className="text-slate-200 font-mono text-[10px]">{kpis.fx_meta.source_label}</span>
            </div>

            <button
              data-tour-id="btn-simulate-allocation"
              onClick={() =>
                onSendPromptToChat(
                  "Considerando nosso saldo no Money Market e os depósitos mensais de US$ 1.000 no CD, qual o melhor plano de alocação de liquidez contra o risco cambial?"
                )
              }
              className="w-full text-center text-xs py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-md transition font-medium flex items-center justify-center gap-1.5"
            >
              <span>Simular Alocação com CFO</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 3. Accordion: Centros de Custo (United Airlines, Tectra, Gusto Pay) */}
      <div
        data-tour-id="executive-panel-cost-centers"
        className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition"
      >
        <div
          onClick={() => toggle("costCenters")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && toggle("costCenters")}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Centros de Custo &amp; Fornecedores
                </h3>
                <ContextualHelpTooltip topicKey="cost_centers_kpi" align="left" />
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                Total 90d: {formatBRL(kpis.total_30d_outflows_brl)}
              </span>
            </div>
          </div>
          {openSections.costCenters ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {openSections.costCenters && (
          <div className="p-4 pt-1 border-t border-slate-800/60 space-y-2 text-xs bg-slate-950/40">
            {cost_centers.slice(0, 5).map((cc, i) => (
              <div
                key={i}
                className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/70 flex items-center justify-between"
              >
                <div className="truncate max-w-[170px]">
                  <div className="font-medium text-slate-200 text-xs truncate" title={cc.cost_center}>
                    {cc.cost_center}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {cc.transaction_count} txs • {formatUSD(cc.total_outflow_usd)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-slate-100 text-xs">{formatBRL(cc.total_outflow_brl)}</div>
                  <div className="text-[10px] text-blue-400 font-bold">{cc.share_of_spend_pct}%</div>
                </div>
              </div>
            ))}

            <button
              data-tour-id="btn-generate-3-tables"
              onClick={() =>
                onSendPromptToChat(
                  "Gere as 3 tabelas de padrões de gasto da empresa em BRL (categorias, fornecedores e recorrências)."
                )
              }
              className="w-full text-center text-xs py-1.5 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded-md transition font-medium flex items-center justify-center gap-1.5 mt-2"
            >
              <span>Gerar 3 Tabelas no Chat</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* 4. Accordion: Relatórios JSON dos Agentes de Background (Loop 1) */}
      <div
        data-tour-id="executive-panel-reports"
        className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition"
      >
        <div
          onClick={() => toggle("reports")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && toggle("reports")}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                  Relatórios de Vigilância (Loop 1)
                </h3>
                <span className="bg-indigo-500/20 text-indigo-300 text-[9px] font-mono px-1.5 py-0.2 rounded border border-indigo-500/30">
                  Ciclo #{intelligence?.cycle_number ?? 1}
                </span>
                <ContextualHelpTooltip topicKey="loop1_reports_kpi" align="left" position="top" />
              </div>
              <span className="text-[11px] text-slate-400">
                3 Agentes Assíncronos Ativos
              </span>
            </div>
          </div>
          {openSections.reports ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {openSections.reports && (
          <div className="p-4 pt-1 border-t border-slate-800/60 space-y-3 text-xs bg-slate-950/40">
            {/* Report: Câmbio & Macro */}
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-indigo-300 text-xs">
                  {macroReport.agent_name}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">{macroReport.status}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {macroReport.analysis}
              </p>
              <button
                onClick={() =>
                  onSendPromptToChat(
                    "Qual a estratégia do Agente Macro para proteger nossa tesouraria da volatilidade cambial sobre os compromissos em USD?"
                  )
                }
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 pt-1"
              >
                <span>Analisar com CFO</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>

            {/* Report: Centros de Custo & CAPEX */}
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-300 text-xs">
                  {capexReport.agent_name}
                </span>
                <span className="text-[10px] text-amber-400 font-mono">{capexReport.status}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {capexReport.analysis}
              </p>
              <button
                onClick={() =>
                  onSendPromptToChat(
                    "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?"
                  )
                }
                className="text-[10px] text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 pt-1"
              >
                <span>Analisar com CFO</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>

            {/* Botão para Rodar Novo Ciclo */}
            <button
              data-tour-id="btn-run-loop1-cycle"
              onClick={onRunCycle}
              disabled={refreshing}
              className="w-full text-center text-xs py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg transition font-medium flex items-center justify-center gap-2 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Executando Ciclo dos Agentes..." : "⚡ Rodar Ciclo de Vigilância"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
