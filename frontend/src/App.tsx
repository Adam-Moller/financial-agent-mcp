import { useState, useEffect } from "react";
import { SandboxBanner } from "./components/SandboxBanner";
import { ExecutivePanel } from "./components/ExecutivePanel";
import { CfoChatPanel } from "./components/CfoChatPanel";
import { AuditHistorySidebar } from "./components/AuditHistorySidebar";
import { ContextualHelpTooltip } from "./components/ContextualHelpTooltip";
import {
  GuidedTourModal,
  ContextualSubTourBanner,
  MAIN_TOUR_STEPS,
} from "./components/GuidedTourModal";
import { fetchIntelligenceDashboard, runIntelligenceCycle } from "./services/api";
import type {
  AuditSessionPreset,
  IntelligenceDashboardResponse,
  PersonaProfile,
} from "./types/api";
import {
  Landmark,
  Bell,
  DollarSign,
  PiggyBank,
  Layers,
  Bot,
  X,
  ArrowRight,
  History,
  Compass,
} from "lucide-react";

const TOUR_STORAGE_KEY = "apex_treasury_guided_tour_v1_seen";

export default function App() {
  const [dashData, setDashData] = useState<IntelligenceDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingCycle, setRefreshingCycle] = useState(false);

  const [activePrompt, setActivePrompt] = useState<string | undefined>(undefined);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [persona, setPersona] = useState<PersonaProfile>("DIDATICO_EXECUTIVO");

  // Item 1: Histórico de Consultas & Auditorias Recentes state
  const [activeHistorySession, setActiveHistorySession] = useState<AuditSessionPreset | null>(
    null
  );
  const [desktopHistoryCollapsed, setDesktopHistoryCollapsed] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  // Item 2: Tour Guiado Interativo state
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);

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
    // Auto-launch discrete onboarding tour on first visit
    try {
      const seen = localStorage.getItem(TOUR_STORAGE_KEY);
      if (!seen) {
        setTourOpen(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleCloseTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, "true");
    } catch {
      // ignore
    }
  };

  const handleOpenTour = () => {
    setTourStepIndex(0);
    setTourOpen(true);
  };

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
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xs sm:text-base font-bold text-white tracking-tight truncate">
                  Apex Treasury &amp; Wealth Copilot
                </h1>
                <span className="hidden sm:inline bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0">
                  v0.1.0 • MCP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block truncate">
                Arquitetura de Dois Loops Desacoplados (Plaid STDIO + Pluggy HTTP)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Botão Tour Guiado Interativo */}
            <button
              type="button"
              onClick={handleOpenTour}
              data-tour-id="btn-open-guided-tour"
              className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition shadow-xs"
              title="Iniciar Tour Guiado Interativo pelos 4 pilares do sistema"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>❓ Tour Guiado</span>
            </button>

            {/* Badge MCP Plaid + Tooltip ? */}
            <div
              data-tour-id="badge-mcp-plaid"
              className="hidden md:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg font-mono text-[10px] text-slate-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Plaid: Connected</span>
              <ContextualHelpTooltip topicKey="mcp_plaid_badge" align="right" />
            </div>

            {/* Badge MCP Pluggy + Tooltip ? */}
            <div
              data-tour-id="badge-mcp-pluggy"
              className="hidden xl:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg font-mono text-[10px] text-slate-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <span>Pluggy: Connected</span>
              <ContextualHelpTooltip topicKey="mcp_pluggy_badge" align="right" />
            </div>

            {/* Sino de Notificações Proativas (Loop 1) com Badge + Tooltip ? */}
            <div className="flex items-center gap-1">
              <button
                data-tour-id="btn-alerts-bell"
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
              <ContextualHelpTooltip
                topicKey="loop1_alerts_bell"
                align="right"
                className="hidden sm:inline-flex"
              />
            </div>
          </div>
        </div>
      </header>

      {/* 2. Barra Mobile Compacta de Navegação Rápida (< 1024px) */}
      <div className="lg:hidden bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
        <button
          data-tour-id="btn-mobile-history"
          onClick={() => setMobileHistoryOpen(true)}
          className="flex-1 min-h-[40px] px-2.5 py-1.5 bg-indigo-950/70 border border-indigo-500/40 rounded-lg text-[11px] font-semibold text-indigo-200 flex items-center justify-center gap-1.5 whitespace-nowrap active:bg-indigo-600 active:text-white transition"
        >
          <History className="w-3.5 h-3.5 text-indigo-400" />
          <span>Histórico (6)</span>
        </button>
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

      {/* 3. Corpo Principal com Layout Flex/Grid Responsivo (Histórico Sidebar + Painel Executivo + Chat CFO) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-5 space-y-4">
        {/* Banner Transparente de Sandbox */}
        <SandboxBanner usdRate={fxRate} sourceLabel={fxSource} />

        {/* Layout Desktop: Sidebar Recolhível de Histórico + Grid (Painel Executivo + Chat CFO) */}
        <div className="flex flex-col lg:flex-row gap-4 items-start">
          {/* Item 1: Barra Lateral de Histórico de Consultas & Auditorias Recentes (Desktop + Mobile Drawer) */}
          <AuditHistorySidebar
            activeSessionId={activeHistorySession?.id ?? null}
            onSelectSession={(session) => setActiveHistorySession(session)}
            onNewSession={() => setActiveHistorySession(null)}
            desktopCollapsed={desktopHistoryCollapsed}
            onToggleDesktopCollapse={() => setDesktopHistoryCollapsed((prev) => !prev)}
            mobileOpen={mobileHistoryOpen}
            onCloseMobile={() => setMobileHistoryOpen(false)}
            renderHelpTooltip={(topicKey) => (
              <ContextualHelpTooltip topicKey={topicKey} align="left" />
            )}
          />

          {/* Painel Executivo + Chat CFO */}
          <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Painel Executivo Desktop (visível em >= 1024px) */}
            <div className="hidden lg:block lg:col-span-4 space-y-4">
              <ExecutivePanel
                data={dashData}
                loading={loading}
                onRunCycle={handleRunCycle}
                refreshing={refreshingCycle}
                onSendPromptToChat={handleSendPromptToChat}
              />
            </div>

            {/* Chat CFO Central */}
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
                activeHistorySession={activeHistorySession}
                onResetHistorySession={() => setActiveHistorySession(null)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* 4. Modal / Bottom-Sheet Mobile com Sub-Tour Contextual Automático */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex flex-col justify-end lg:hidden animate-fade-in">
          <div className="bg-slate-900 border-t border-slate-800 rounded-t-2xl max-h-[84vh] flex flex-col p-4 shadow-2xl">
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

            {/* Sub-Tour Automático ao Abrir o Bottom-Sheet Mobile */}
            <div className="pt-2.5">
              <ContextualSubTourBanner screenType="mobile_financial_drawer" />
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

      {/* 5. Modal de Alertas Proativos (Loop 1) com Sub-Tour Contextual Automático */}
      {showAlertsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-100">
                  Central de Alertas Proativos (Loop 1)
                </h3>
                <ContextualHelpTooltip topicKey="loop1_alerts_bell" align="left" />
              </div>
              <button
                onClick={() => setShowAlertsModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-Tour Automático ao Abrir o Modal de Alertas Proativos */}
            <ContextualSubTourBanner screenType="alerts_modal" />

            <div className="space-y-3 max-h-[55vh] overflow-y-auto">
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

      {/* 6. Item 2: Tour Guiado Interativo Flutuante com Destaque Visual (Spotlight Ring) */}
      <GuidedTourModal
        isOpen={tourOpen}
        currentStepIndex={tourStepIndex}
        onSelectStep={(idx) => setTourStepIndex(idx)}
        onNext={() =>
          setTourStepIndex((prev) => Math.min(prev + 1, MAIN_TOUR_STEPS.length - 1))
        }
        onPrev={() => setTourStepIndex((prev) => Math.max(prev - 1, 0))}
        onClose={handleCloseTour}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-3 text-center text-[11px] text-slate-500">
        <p>Apex Treasury &amp; Wealth Copilot • Projeto Final Bootcamp Bradesco (DIO)</p>
      </footer>
    </div>
  );
}
