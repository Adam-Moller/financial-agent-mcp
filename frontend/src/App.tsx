import { useEffect, useState } from "react";
import { SandboxBanner } from "./components/SandboxBanner";
import { TreasuryDashboard } from "./components/TreasuryDashboard";
import { NotificationCenter } from "./components/NotificationCenter";
import { CfoChatPanel } from "./components/CfoChatPanel";
import { fetchTreasuryOverview, fetchProactiveAlerts, triggerSurveillanceCycle } from "./services/api";
import type { ProactiveAlert, TreasuryKpiSummary } from "./types/api";
import { Landmark } from "lucide-react";

export default function App() {
  const [kpis, setKpis] = useState<TreasuryKpiSummary | null>(null);
  const [alerts, setAlerts] = useState<ProactiveAlert[]>([]);
  const [loadingKpis, setLoadingKpis] = useState(true);
  const [refreshingCycle, setRefreshingCycle] = useState(false);

  const [activePrompt, setActivePrompt] = useState<string | undefined>(undefined);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [kpiData, alertsData] = await Promise.all([
        fetchTreasuryOverview(),
        fetchProactiveAlerts(),
      ]);
      setKpis(kpiData);
      setAlerts(alertsData.alerts);
    } catch (err) {
      console.error("Error loading cockpit data:", err);
    } finally {
      setLoadingKpis(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefreshCycle = async () => {
    setRefreshingCycle(true);
    try {
      const res = await triggerSurveillanceCycle();
      setAlerts(res.alerts);
    } catch (err) {
      console.error("Error triggering surveillance cycle:", err);
    } finally {
      setRefreshingCycle(false);
    }
  };

  const handleSelectAlertPrompt = (prompt: string, alertId: string) => {
    setActivePrompt(prompt);
    setActiveAlertId(alertId);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  Apex Treasury &amp; Wealth Copilot
                </h1>
                <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-mono px-2 py-0.5 rounded-full">
                  v0.1.0 • MCP
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Sistema Financeiro Multiagente com Vigilância Assíncrona (Loop 1) e Atendimento Auditado (Loop 2)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg font-mono text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Plaid: Connected
            </span>
            <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg font-mono text-[11px]">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Pluggy: Connected
            </span>
          </div>
        </div>
      </header>

      {/* Main Cockpit Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Transparent Sandbox Banner */}
        <SandboxBanner
          usdRate={kpis?.fx_meta.usd_brl_rate ?? 5.85}
          sourceLabel={kpis?.fx_meta.source_label ?? "PTAX Referencial Demonstrativa"}
        />

        {/* Deterministic Financial Cockpit */}
        <TreasuryDashboard kpis={kpis} loading={loadingKpis} />

        {/* Proactive Intelligence Center (Loop 1) */}
        <NotificationCenter
          alerts={alerts}
          onSelectPrompt={handleSelectAlertPrompt}
          onRefreshCycle={handleRefreshCycle}
          refreshing={refreshingCycle}
        />

        {/* Audited CFO Chat Panel (Loop 2) */}
        <CfoChatPanel
          initialPrompt={activePrompt}
          initialAlertId={activeAlertId}
          onClearInitialPrompt={() => {
            setActivePrompt(undefined);
            setActiveAlertId(null);
          }}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>
          Projeto Final Bootcamp Bradesco • Arquitetura de Dois Loops Desacoplados (MCP Plaid STDIO + Pluggy HTTP)
        </p>
      </footer>
    </div>
  );
}
