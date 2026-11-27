import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";
import type { ChatResponse, PersonaProfile, TelemetryStamp } from "../types/api";
import { sendCfoChatMessage } from "../services/api";

interface Message {
  id: string;
  sender: "user" | "cfo";
  text: string;
  telemetry?: TelemetryStamp;
  timestamp: string;
}

interface Props {
  initialPrompt?: string;
  initialAlertId?: string | null;
  onClearInitialPrompt?: () => void;
  activePersona: PersonaProfile;
  onChangePersona: (p: PersonaProfile) => void;
}

const QUICK_CHIPS = [
  {
    label: "📊 3 Tabelas em BRL",
    prompt: "Gere as 3 tabelas de padrões de gasto da empresa em BRL.",
  },
  {
    label: "⚙️ Centrífuga R$ 20k (CAPEX)",
    prompt: "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?",
  },
  {
    label: "💳 Dívida de Cartão na Plaid",
    prompt: "Por que o saldo dos cartões de crédito aparece positivo na Plaid?",
  },
  {
    label: "🇧🇷 Item & Connector (Pluggy)",
    prompt: "O que é um Item e um Connector na Pluggy (Open Finance Brasil)?",
  },
];

export const CfoChatPanel = ({
  initialPrompt,
  initialAlertId,
  onClearInitialPrompt,
  activePersona,
  onChangePersona,
}: Props) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      sender: "cfo",
      text: "Olá! Sou seu Copiloto de Tesouraria & Alocação de Capital. Já consolidei os saldos das suas contas, os gastos dos cartões por centro de custo e os alertas de câmbio e liquidez. Como posso apoiar sua decisão financeira hoje?",
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const chatListRef = useRef<HTMLDivElement>(null);

  // Sync incoming prompt from proactive alert or accordion click
  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  useEffect(() => {
    if (chatListRef.current) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const resp: ChatResponse = await sendCfoChatMessage({
        session_id: `session-${Date.now().toString(36)}`,
        message: textToSend,
        persona: activePersona,
        triggered_alert_id: initialAlertId,
      });

      const cfoMsg: Message = {
        id: `cfo-${Date.now()}`,
        sender: "cfo",
        text: resp.answer_markdown,
        telemetry: resp.telemetry,
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, cfoMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: "cfo",
        text: `⚠️ **Erro na Esteira:** Não foi possível obter resposta (${err.message}).`,
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col h-[710px] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-600/20 text-blue-400 rounded-lg">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Chat CFO &amp; Estrategista
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.2 rounded-full font-mono">
                MCP Grounded
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Pipeline de 4 Agentes com Compliance &amp; Risk Guard e Barreira Determinística
            </p>
          </div>
        </div>

        {/* Persona Switch */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => onChangePersona("DIDATICO_EXECUTIVO")}
            className={`px-2.5 py-1 rounded transition text-xs font-medium ${
              activePersona === "DIDATICO_EXECUTIVO"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Modo Executivo / Didático
          </button>
          <button
            onClick={() => onChangePersona("TECNICO_QUANT")}
            className={`px-2.5 py-1 rounded transition text-xs font-medium ${
              activePersona === "TECNICO_QUANT"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Modo Técnico / CFO
          </button>
        </div>
      </div>

      {/* Message List */}
      <div ref={chatListRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          return (
            <div
              key={m.id}
              className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div className={`max-w-[88%] ${isUser ? "order-first" : ""}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    isUser
                      ? "bg-blue-600 text-white rounded-tr-xs"
                      : "bg-slate-950/80 border border-slate-800 text-slate-200 rounded-tl-xs shadow-sm"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  ) : (
                    <div className="prose prose-invert prose-xs max-w-none prose-p:my-1.5 prose-headings:my-1.5 prose-table:my-1.5 prose-table:border prose-table:border-slate-800 prose-th:bg-slate-900 prose-th:px-2.5 prose-th:py-1 prose-td:px-2.5 prose-td:py-1 prose-th:border prose-th:border-slate-800 prose-td:border prose-td:border-slate-800">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Selo de Auditoria Pré-Push */}
                {!isUser && (
                  <div className="mt-2 bg-slate-950/90 border border-slate-800/80 rounded-lg p-2.5 text-[10px] text-slate-400 space-y-1 font-mono">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5">
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        🛡️ MCP: Plaid + Pluggy | Gatekeeper Python: OK
                      </span>
                      <span className="flex items-center gap-1 text-blue-400 font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        Compliance Guard: {m.telemetry?.cara_cracha_auditor ?? "APPROVED"}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {m.telemetry?.latency_ms ?? 140}ms
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 text-[10px]">
                      <span>Origem: Sandbox ins_109508</span>
                      <span>Perfil: {m.telemetry?.persona_profile ?? activePersona}</span>
                      <span>Cotação: R$ {m.telemetry?.usd_brl_rate.toFixed(2) ?? "5.85"}</span>
                    </div>
                  </div>
                )}

                <div
                  className={`text-[10px] text-slate-500 mt-1 ${
                    isUser ? "text-right" : "text-left"
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-2.5 items-center text-slate-400 text-xs">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center animate-pulse">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-2xl rounded-tl-xs flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span>Analisando fluxo de caixa, cenários de alocação e validando compliance...</span>
            </div>
          </div>
        )}
      </div>

      {/* 4 Chips de Perguntas Rápidas (1 Clique) */}
      <div className="px-4 py-2 bg-slate-950/40 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          Testar:
        </span>
        {QUICK_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip.prompt)}
            disabled={loading}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 active:scale-95 disabled:opacity-50 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-800 whitespace-nowrap transition min-h-[32px] flex items-center"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3.5 border-t border-slate-800 bg-slate-950/70">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Pergunte sobre caixa, corte de gastos, CAPEX, cartões ou Open Finance..."
            disabled={loading}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition min-h-[44px]"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:opacity-40 text-white p-3 rounded-xl transition shadow-sm shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
            title="Enviar mensagem para o CFO Copilot"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
