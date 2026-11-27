import { useState, useEffect } from "react";
import { SandboxBanner } from "./components/SandboxBanner";
import { ExecutivePanel } from "./components/ExecutivePanel";
import { CfoChatPanel } from "./components/CfoChatPanel";
import { fetchIntelligenceDashboard, runIntelligenceCycle } from "./services/api";
import type { IntelligenceDashboardResponse, PersonaProfile } from "./types/api";
import {
  Landmark,
  Bell,
  DollarSign,
  PiggyBank,
  Layers,
  Bot,
  X,
  ArrowRight,
} from "lucide-react";

export default function App() {
  const [dashData, setDashData] = useState<IntelligenceDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingCycle, setRefreshingCycle] = useState(false);

  const [activePrompt, setActivePrompt] = useState<string | undefined>(undefined);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [persona, setPersona] = useState<PersonaProfile>("DIDATICO_EXECUTIVO");

  // Mobile drawer / bottom-sheet state
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string>("cash");
  const [showAlertsModal, setShowAlertsModal] = useState(false);

  const loadDashboard = async () => {
    try {
      const data = await fetchIntelligenceDashboard();
      setDashData(data);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleRunCycle = async () => {
    setRefreshingCycle(true);
    try {
      await runIntelligenceCycle();
      await loadDashboard();
    } catch (err) {
      console.error("Error running cycle:", err);
    } finally {
      setRefreshingCycle(false);
    }
  };

  const handleSendPromptToChat = (prompt: string, alertId?: string) => {
    setActivePrompt(prompt);
    if (alertId) setActiveAlertId(alertId);
    setMobileDrawerOpen(false);
    setShowAlertsModal(false);
  };

  const openMobileTab = (section: string) => {
    setMobileSection(section);
    setMobileDrawerOpen(true);
  };

  const alerts = dashData?.proactive_alerts ?? [];
  const fxRate = dashData?.kpis.fx_meta.usd_brl_rate ?? 5.85;
  const fxSource = dashData?.kpis.fx_meta.source_label ?? "PTAX Referencial Demonstrativa";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. Header Responsivo */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Apex Treasury &amp; Wealth Copilot
                </h1>
                <span className="hidden sm:inline bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-mono px-2 py-0.5 rounded-full">
                  v0.1.0 • MCP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Arquitetura de Dois Loops Desacoplados (Plaid STDIO + Pluggy HTTP)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg font-mono text-[10px] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Plaid: Connected
            </span>
            <span className="hidden sm:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg font-mono text-[10px] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              Pluggy: Connected
            </span>

            {/* Sino de Notificações Proativas (Loop 1) com Badge */}
            <button
              onClick={() => setShowAlertsModal(true)}
              className="relative p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition text-slate-300 hover:text-white"
              title="Central de Alertas Proativos do Loop 1"
            >
              <Bell className="w-4 h-4" />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center animate-bounce">
                  {alerts.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Barra Mobile Compacta de Navegação Rápida (< 1024px) */}
      <div className="lg:hidden bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
        <button
          onClick={() => openMobileTab("cash")}
          className="flex-1 min-h-[40px] px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-medium text-slate-300 flex items-center justify-center gap-1.5 whitespace-nowrap active:bg-blue-600 active:text-white transition"
        >
          <DollarSign className="w-3.5 h-3.5 text-blue-400" />
          <span>Caixa &amp; Passivo</span>
        </button>
        <button
          onClick={() => openMobileTab("allocation")}
          className="flex-1 min-h-[40px] px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-medium text-slate-300 flex items-center justify-center gap-1.5 whitespace-nowrap active:bg-blue-600 active:text-white transition"
        >
          <PiggyBank className="w-3.5 h-3.5 text-emerald-400" />
          <span>Câmbio &amp; Ativos</span>
        </button>
        <button
          onClick={() => openMobileTab("costCenters")}
          className="flex-1 min-h-[40px] px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-medium text-slate-300 flex items-center justify-center gap-1.5 whitespace-nowrap active:bg-blue-600 active:text-white transition"
        >
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          <span>Centros de Custo</span>
        </button>
        <button
          onClick={() => openMobileTab("reports")}
          className="flex-1 min-h-[40px] px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-medium text-slate-300 flex items-center justify-center gap-1.5 whitespace-nowrap active:bg-blue-600 active:text-white transition"
        >
          <Bot className="w-3.5 h-3.5 text-indigo-400" />
          <span>Relatórios Loop 1</span>
        </button>
      </div>

      {/* 3. Corpo Principal com Grid Responsivo */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
        {/* Banner Transparente de Sandbox */}
        <SandboxBanner usdRate={fxRate} sourceLabel={fxSource} />

        {/* Layout Grid: 4 colunas para Painel Executivo no Desktop | 8 colunas para Chat CFO */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Painel Executivo Desktop (visível apenas em >= 1024px) */}
          <div className="hidden lg:block lg:col-span-4 space-y-4">
            <ExecutivePanel
              data={dashData}
              loading={loading}
              onRunCycle={handleRunCycle}
              refreshing={refreshingCycle}
              onSendPromptToChat={handleSendPromptToChat}
            />
          </div>

          {/* Chat CFO Central (12 cols mobile, 8 cols desktop) */}
          <div className="col-span-1 lg:col-span-8">
            <CfoChatPanel
              initialPrompt={activePrompt}
              initialAlertId={activeAlertId}
              onClearInitialPrompt={() => {
                setActivePrompt(undefined);
                setActiveAlertId(null);
              }}
              activePersona={persona}
              onChangePersona={setPersona}
            />
          </div>
        </div>
      </main>

      {/* 4. Modal / Bottom-Sheet Mobile com Ergonomia na Zona do Polegar */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex flex-col justify-end lg:hidden animate-fade-in">
          <div className="bg-slate-900 border-t border-slate-800 rounded-t-2xl max-h-[80vh] flex flex-col p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                Painel Financeiro &amp; Relatórios Loop 1
              </h3>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto py-3 space-y-3">
              <ExecutivePanel
                data={dashData}
                loading={loading}
                onRunCycle={handleRunCycle}
                refreshing={refreshingCycle}
                onSendPromptToChat={handleSendPromptToChat}
                activeDrawerSection={mobileSection}
              />
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal de Alertas Proativos (Loop 1) */}
      {showAlertsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-100">
                  Central de Alertas Proativos (Loop 1)
                </h3>
              </div>
              <button
                onClick={() => setShowAlertsModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {alerts.map((al) => (
                <div
                  key={al.alert_id}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-amber-400 uppercase tracking-wider">
                      {al.category}
                    </span>
                    <span className="text-slate-500">
                      {new Date(al.created_at).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-100">{al.title}</h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{al.summary}</p>
                  <button
                    onClick={() => handleSendPromptToChat(al.suggested_chat_prompt, al.alert_id)}
                    className="w-full text-center text-xs py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition font-medium flex items-center justify-center gap-1.5 min-h-[40px]"
                  >
                    <span>Analisar com CFO</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-3 text-center text-[11px] text-slate-500">
        <p>Apex Treasury &amp; Wealth Copilot • Projeto Final Bootcamp Bradesco (DIO)</p>
      </footer>
    </div>
  );
}
