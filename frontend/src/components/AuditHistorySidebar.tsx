import {
  History,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  CheckCircle2,
  X,
  ArrowRight,
  Plane,
  Utensils,
  Briefcase,
  Bike,
  Users,
  Settings,
} from "lucide-react";
import type { AuditSessionPreset } from "../types/api";
import { AUDIT_HISTORY_SESSIONS } from "../data/auditHistorySessions";
import { ContextualSubTourBanner } from "./GuidedTourModal";

interface Props {
  activeSessionId: string | null;
  onSelectSession: (session: AuditSessionPreset) => void;
  onNewSession: () => void;
  desktopCollapsed: boolean;
  onToggleDesktopCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  renderHelpTooltip?: (id: string) => React.ReactNode;
}

const getSessionIcon = (id: string) => {
  if (id.includes("united")) return <Plane className="w-3.5 h-3.5 text-sky-400" />;
  if (id.includes("kfc")) return <Utensils className="w-3.5 h-3.5 text-amber-400" />;
  if (id.includes("tectra")) return <Briefcase className="w-3.5 h-3.5 text-purple-400" />;
  if (id.includes("madison")) return <Bike className="w-3.5 h-3.5 text-emerald-400" />;
  if (id.includes("gusto")) return <Users className="w-3.5 h-3.5 text-indigo-400" />;
  return <Settings className="w-3.5 h-3.5 text-rose-400" />;
};

export const AuditHistorySidebar = ({
  activeSessionId,
  onSelectSession,
  onNewSession,
  desktopCollapsed,
  onToggleDesktopCollapse,
  mobileOpen,
  onCloseMobile,
  renderHelpTooltip,
}: Props) => {
  const renderSessionCards = (isMobile = false) => (
    <div className="space-y-2">
      {AUDIT_HISTORY_SESSIONS.map((session) => {
        const isActive = activeSessionId === session.id;
        return (
          <button
            key={session.id}
            data-tour-id={`history-item-${session.id}`}
            onClick={() => {
              onSelectSession(session);
              if (isMobile) onCloseMobile();
            }}
            className={`w-full text-left p-2.5 rounded-xl border transition-all group relative ${
              isActive
                ? "bg-blue-950/60 border-blue-500/60 shadow-md shadow-blue-950/50 ring-1 ring-blue-500/30"
                : "bg-slate-950/60 hover:bg-slate-900 border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="p-1 rounded-md bg-slate-900 border border-slate-800 shrink-0">
                  {getSessionIcon(session.id)}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 truncate">
                  {session.badge}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0">
                {session.amountLabel}
              </span>
            </div>

            <h4
              className={`text-xs font-semibold leading-snug mb-1 transition ${
                isActive ? "text-blue-200" : "text-slate-100 group-hover:text-blue-300"
              }`}
            >
              {session.title}
            </h4>

            <p className="text-[11px] text-slate-400 line-clamp-1 mb-1.5">{session.subtitle}</p>

            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
              <span className="flex items-center gap-1 text-emerald-400/90 font-mono">
                <CheckCircle2 className="w-2.5 h-2.5" />
                Auditado MCP
              </span>
              <span className="flex items-center gap-1 text-blue-400 font-medium group-hover:translate-x-0.5 transition-transform">
                {isActive ? "Em tela" : "Abrir e continuar"}
                <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* 1. Desktop Collapsible Sidebar (Estilo Gemini Sidebar) */}
      <aside
        data-tour-id="history-sidebar-desktop"
        className={`hidden lg:flex flex-col bg-slate-900/90 border border-slate-800 rounded-xl shadow-sm transition-all duration-300 overflow-hidden shrink-0 h-[710px] ${
          desktopCollapsed ? "w-14" : "w-76"
        }`}
      >
        {/* Top Bar */}
        <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2">
          {!desktopCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 bg-indigo-500/15 text-indigo-400 rounded-lg shrink-0">
                <History className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs font-bold text-slate-100 uppercase tracking-wider truncate">
                    Histórico de Consultas
                  </h2>
                  {renderHelpTooltip && renderHelpTooltip("history_sidebar")}
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  6 Auditorias Recentes • 1-Click
                </p>
              </div>
            </div>
          )}

          <button
            data-tour-id="btn-toggle-history-desktop"
            onClick={onToggleDesktopCollapse}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-800 transition mx-auto shrink-0"
            title={desktopCollapsed ? "Expandir Histórico de Consultas" : "Recolher Barra Lateral"}
          >
            {desktopCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 text-blue-400" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Action: Nova Consulta */}
        <div className="p-2.5 border-b border-slate-800/60 bg-slate-950/30">
          <button
            data-tour-id="btn-new-audit-session"
            onClick={onNewSession}
            className={`w-full flex items-center justify-center gap-2 py-2 px-2.5 rounded-lg text-xs font-medium transition border ${
              activeSessionId === null
                ? "bg-blue-600/20 border-blue-500/40 text-blue-300"
                : "bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200"
            }`}
            title="Iniciar nova consulta limpa com o Copiloto CFO"
          >
            <PlusCircle className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            {!desktopCollapsed && <span>Nova Consulta CFO</span>}
          </button>
        </div>

        {/* Sub-Tour Contextual do Painel de Histórico (Desktop Expandido) */}
        {!desktopCollapsed && (
          <div className="px-2.5 pt-2">
            <ContextualSubTourBanner screenType="history_panel" compact />
          </div>
        )}

        {/* Session List or Collapsed Icons */}
        {desktopCollapsed ? (
          <div className="flex-1 overflow-y-auto py-3 flex flex-col items-center gap-2.5">
            {AUDIT_HISTORY_SESSIONS.map((s, idx) => {
              const isActive = activeSessionId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelectSession(s)}
                  title={`${s.title} (${s.amountLabel})`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition relative ${
                    isActive
                      ? "bg-blue-600/30 border-blue-500 text-white shadow-sm"
                      : "bg-slate-950/80 hover:bg-slate-800 border-slate-800 text-slate-400"
                  }`}
                >
                  {getSessionIcon(s.id)}
                  <span className="absolute -bottom-1 -right-1 text-[8px] font-mono bg-slate-900 border border-slate-700 px-1 rounded text-slate-300">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">{renderSessionCards(false)}</div>
        )}
      </aside>

      {/* 2. Mobile / Tablet Drawer (< 1024px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex lg:hidden animate-fade-in">
          <div
            data-tour-id="history-drawer-mobile"
            className="bg-slate-900 border-r border-slate-800 w-[88vw] max-w-sm h-full flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                      Histórico de Consultas
                    </h3>
                    {renderHelpTooltip && renderHelpTooltip("history_sidebar")}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Clique para abrir e continuar a conversa
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseMobile}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-800 bg-slate-950/40 space-y-2.5">
              <button
                onClick={() => {
                  onNewSession();
                  onCloseMobile();
                }}
                className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 shadow-sm min-h-[42px]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Iniciar Nova Consulta Limpa</span>
              </button>

              {/* Sub-Tour Automático ao Abrir o Drawer Mobile do Histórico */}
              <ContextualSubTourBanner screenType="history_panel" />
            </div>

            <div className="flex-1 overflow-y-auto p-3">{renderSessionCards(true)}</div>
          </div>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
