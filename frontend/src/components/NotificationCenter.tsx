import { Bell, RefreshCw, ArrowRight } from "lucide-react";
import type { ProactiveAlert } from "../types/api";

interface Props {
  alerts: ProactiveAlert[];
  onSelectPrompt: (prompt: string, alertId: string) => void;
  onRefreshCycle: () => void;
  refreshing: boolean;
}

export const NotificationCenter: React.FC<Props> = ({
  alerts,
  onSelectPrompt,
  onRefreshCycle,
  refreshing,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
              Central de Vigilância Assíncrona
              <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-indigo-500/30">
                Loop 1 Ativo
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Alertas gerados pelos Agentes de Bolsa, Sentimento Social e Macro/Câmbio
            </p>
          </div>
        </div>

        <button
          onClick={onRefreshCycle}
          disabled={refreshing}
          className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition"
          title="Executar novo ciclo de vigilância dos agentes assíncronos"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-blue-400" : ""}`} />
          {refreshing ? "Analisando..." : "Simular Ciclo Loop 1"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {alerts.map((al) => {
          const isCritical = al.severity === "CRITICAL";
          const isWarning = al.severity === "WARNING";

          return (
            <div
              key={al.alert_id}
              className={`rounded-lg p-3.5 border transition flex flex-col justify-between ${
                isCritical
                  ? "bg-rose-950/20 border-rose-800/40 hover:border-rose-600/70"
                  : isWarning
                  ? "bg-amber-950/20 border-amber-800/40 hover:border-amber-600/70"
                  : "bg-blue-950/20 border-blue-800/40 hover:border-blue-600/70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span
                    className={`font-semibold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${
                      isCritical
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        : isWarning
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                    }`}
                  >
                    {al.category.replace("_", " ")}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(al.created_at).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-100 mb-1">{al.title}</h4>
                <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed mb-3">
                  {al.summary}
                </p>
              </div>

              <button
                onClick={() => onSelectPrompt(al.suggested_chat_prompt, al.alert_id)}
                className="w-full mt-auto flex items-center justify-center gap-1.5 text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-blue-300 hover:text-blue-200 border border-slate-700/80 rounded-md py-1.5 transition group"
              >
                <span>Analisar no Chat</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
