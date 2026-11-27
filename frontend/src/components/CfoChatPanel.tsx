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
}

const QUICK_QUESTIONS = [
  {
    title: "Saldo & Dívida de Cartão",
    prompt: "Qual é o nosso saldo líquido disponível hoje e por que a fatura do cartão corporativo aparece contabilizada como passivo/dívida?",
  },
  {
    title: "Simulação de CAPEX (Máquina R$ 20k)",
    prompt: "Se eu cortar 50% dos gastos com United Airlines e renegociar o contrato com a Tectra Inc, em quantos meses consigo autofinanciar a compra de um maquinário de R$ 20.000 sem impactar a folha da Gusto Pay?",
  },
  {
    title: "Aporte em Renda Fixa (CD DEPOSIT)",
    prompt: "Identifiquei 3 aportes de US$ 1.000 em CD DEPOSIT. Qual a estratégia recomendada para rentabilizar nossa reserva no Plaid Money Market frente ao CDI?",
  },
  {
    title: "Open Finance: Item & Connector",
    prompt: "Explique o que é um Item e um Connector no ecossistema da Pluggy e no Open Finance brasileiro, citando as fontes oficiais da documentação.",
  },
];

export const CfoChatPanel: React.FC<Props> = ({
  initialPrompt,
  initialAlertId,
  onClearInitialPrompt,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      sender: "cfo",
      text: "Olá! Sou o **Apex Treasury & Wealth Copilot**. Estou conectado aos servidores MCP do **Plaid Sandbox (`ins_109508`)** e **Pluggy Open Finance Brasil**, com esteira auditada pelo *Auditor Cara-Crachá*.\n\nComo posso ajudar na tomada de decisão financeira da empresa hoje?",
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [persona, setPersona] = useState<PersonaProfile>("DIDATICO_EXECUTIVO");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync incoming prompt from proactive alert click
  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
        persona: persona,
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
        text: `⚠️ **Erro na Esteira Multiagente:** Não foi possível processar a requisição (${err.message}). Certifique-se de que o backend FastAPI está em execução na porta 8000.`,
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col h-[700px] shadow-sm">
      {/* Chat Header with Persona Toggle */}
      <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 rounded-t-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Chat CFO &amp; Estrategista de Tesouraria
              <span className="text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">
                MCP Live Grounded
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Pipeline de 4 Agentes com Auditor "Cara-Crachá" e Barreira Determinística
            </p>
          </div>
        </div>

        {/* Persona Mode Switch */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setPersona("DIDATICO_EXECUTIVO")}
            className={`px-3 py-1 rounded-md transition font-medium ${
              persona === "DIDATICO_EXECUTIVO"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Modo Didático / Executivo
          </button>
          <button
            onClick={() => setPersona("TECNICO_QUANT")}
            className={`px-3 py-1 rounded-md transition font-medium ${
              persona === "TECNICO_QUANT"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Modo Técnico / Quant
          </button>
        </div>
      </div>

      {/* Suggested Quick Questions */}
      <div className="px-5 py-2.5 bg-slate-950/30 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-medium text-slate-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Consultas Rápidas:
        </span>
        {QUICK_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q.prompt)}
            disabled={loading}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-slate-300 hover:text-white px-2.5 py-1 rounded-md border border-slate-800 whitespace-nowrap transition"
          >
            {q.title}
          </button>
        ))}
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          return (
            <div
              key={m.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] ${isUser ? "order-first" : ""}`}>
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
                    <div className="prose prose-invert prose-xs max-w-none prose-table:border prose-table:border-slate-800 prose-th:bg-slate-900 prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2 prose-th:border prose-th:border-slate-800 prose-td:border prose-td:border-slate-800">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Audit Telemetry Stamp */}
                {!isUser && m.telemetry && (
                  <div className="mt-2 bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5 text-[10px] text-slate-400 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5 font-mono">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        Gatekeeper Determinístico: {m.telemetry.deterministic_gatekeeper}
                      </span>
                      <span className="flex items-center gap-1 text-blue-400">
                        <ShieldCheck className="w-3 h-3" />
                        Auditor Cara-Crachá: {m.telemetry.cara_cracha_auditor} (Tentativas: {m.telemetry.auditor_attempts})
                      </span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {m.telemetry.latency_ms}ms
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 text-[10px]">
                      <span>Fontes MCP: Plaid STDIO + Pluggy HTTP</span>
                      <span>Perfil: {m.telemetry.persona_profile}</span>
                      <span>Cotação: R$ {m.telemetry.usd_brl_rate.toFixed(2)}</span>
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
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-2xl rounded-tl-xs flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span>Orquestrando agentes, consultando MCP e executando auditoria Cara-Crachá...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50 rounded-b-xl">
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
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white p-3 rounded-xl transition shadow-sm shrink-0"
            title="Enviar mensagem para o CFO Copilot"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
