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
  FolderOpen,
  RotateCcw,
  ArrowRight,
  Plus,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Film,
  X,
} from "lucide-react";
import type {
  AttachmentKind,
  AuditSessionPreset,
  ChatAttachmentPayload,
  ChatMessageItem,
  ChatResponse,
  PersonaProfile,
} from "../types/api";
import { sendCfoChatMessage } from "../services/api";
import { ContextualHelpTooltip } from "./ContextualHelpTooltip";

interface Props {
  initialPrompt?: string;
  initialAlertId?: string | null;
  onClearInitialPrompt?: () => void;
  activePersona: PersonaProfile;
  onChangePersona: (p: PersonaProfile) => void;
  activeHistorySession?: AuditSessionPreset | null;
  onResetHistorySession?: () => void;
}

const DEFAULT_WELCOME_MESSAGE: ChatMessageItem = {
  id: "welcome-msg",
  sender: "cfo",
  text: "Olá! Sou seu Copiloto de Tesouraria & Alocação de Capital. Já consolidei os saldos das suas contas, os gastos dos cartões por centro de custo e os alertas de câmbio e liquidez. Você pode retomar qualquer uma das **6 Consultas do Histórico** na barra lateral ou anexar documentos, fotos e vídeos no botão **`+`** para auditoria multimodal. Como posso apoiar sua decisão financeira hoje?",
  timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
};

const QUICK_CHIPS = [
  {
    label: "📊 3 Tabelas em BRL",
    prompt: "Gere as 3 tabelas de padrões de gasto da empresa em BRL.",
  },
  {
    label: "⚙️ Centrífuga R$ 20k (CAPEX)",
    prompt:
      "Se eu cortar 50% das viagens (United Airlines) e renegociar a Tectra Inc, consigo comprar uma centrífuga de R$ 20.000?",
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

const SIMULATED_CENTRIFUGE_ATTACHMENT: ChatAttachmentPayload = {
  filename: "Proposta Centrífuga.pdf",
  mime_type: "application/pdf",
  size_bytes: 312_400,
  kind: "document",
  is_simulated: true,
  text_content:
    "PROPOSTA COMERCIAL #2026-89 — Equipamento: Centrífuga Industrial de Alta Rotação (Inox 316L). Valor Total: R$ 20.000,00 (US$ 3,418.80). Condições: À vista ou parcelado em até 9x sem juros. Garantia técnica: 24 meses.",
};

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const CfoChatPanel = ({
  initialPrompt,
  initialAlertId,
  onClearInitialPrompt,
  activePersona,
  onChangePersona,
  activeHistorySession,
  onResetHistorySession,
}: Props) => {
  const [messages, setMessages] = useState<ChatMessageItem[]>([DEFAULT_WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  // Multimodal attachment state
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachmentPayload | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);

  const chatListRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const vidInputRef = useRef<HTMLInputElement>(null);

  // Sync selected history session into the chat thread
  useEffect(() => {
    if (activeHistorySession) {
      setMessages(activeHistorySession.messages);
    } else {
      setMessages([DEFAULT_WELCOME_MESSAGE]);
    }
  }, [activeHistorySession]);

  // Sync incoming prompt from proactive alert or accordion click
  useEffect(() => {
    if (initialPrompt) {
      setInputText(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // Auto-resize textarea vertically up to 4 lines (~104px) with lateral scrollbar afterwards
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxFourLinesPx = 104;
    const nextHeight = Math.min(Math.max(el.scrollHeight, 44), maxFourLinesPx);
    el.style.height = `${nextHeight}px`;
  }, [inputText]);

  // Close attachment menu when clicking outside
  useEffect(() => {
    if (!attachMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target as Node)) {
        setAttachMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [attachMenuOpen]);

  useEffect(() => {
    if (chatListRef.current) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, kind: AttachmentKind) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    setAttachMenuOpen(false);
    setAttachError(null);

    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setAttachError(`O arquivo "${file.name}" excede o limite de 10MB.`);
      return;
    }

    const ext = file.name.toLowerCase().split(".").pop() || "";
    const isTextReadable = ["txt", "csv", "json"].includes(ext);
    const previewUrl =
      kind === "image" || kind === "video" ? URL.createObjectURL(file) : null;

    if (isTextReadable) {
      const reader = new FileReader();
      reader.onload = () => {
        const textContent = typeof reader.result === "string" ? reader.result : "";
        setPendingAttachment({
          filename: file.name,
          mime_type: file.type || "text/plain",
          size_bytes: file.size,
          kind: "document",
          text_content: textContent.slice(0, 60000),
          preview_url: null,
        });
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const b64 = typeof reader.result === "string" ? reader.result : null;
        setPendingAttachment({
          filename: file.name,
          mime_type: file.type || "application/octet-stream",
          size_bytes: file.size,
          kind,
          base64_data: b64,
          preview_url: previewUrl,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulateAttachment = () => {
    setAttachError(null);
    setAttachMenuOpen(false);
    setPendingAttachment(SIMULATED_CENTRIFUGE_ATTACHMENT);
    if (!inputText.trim()) {
      setInputText(
        "Analise a proposta comercial anexada (Proposta Centrífuga.pdf - R$ 20.000,00) cruzando com nosso caixa, reserva de liquidez e cortes na United Airlines e Tectra Inc."
      );
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = (
      customText ??
      (inputText.trim() ||
        (pendingAttachment
          ? `Auditar anexo multimodal "${pendingAttachment.filename}" cruzando com os saldos de tesouraria.`
          : ""))
    ).trim();

    if (!textToSend || loading) return;

    const attachmentToSend = pendingAttachment;

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      attachment: attachmentToSend,
    };

    const previousHistoryContext = messages.map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setPendingAttachment(null);
    setAttachError(null);
    setLoading(true);

    try {
      const resp: ChatResponse = await sendCfoChatMessage({
        session_id: activeHistorySession?.id ?? `session-${Date.now().toString(36)}`,
        message: textToSend,
        persona: activePersona,
        triggered_alert_id: initialAlertId,
        history_context: previousHistoryContext,
        attachment: attachmentToSend
          ? {
              filename: attachmentToSend.filename,
              mime_type: attachmentToSend.mime_type,
              size_bytes: attachmentToSend.size_bytes,
              kind: attachmentToSend.kind,
              text_content: attachmentToSend.text_content,
              base64_data: attachmentToSend.base64_data,
              is_simulated: attachmentToSend.is_simulated,
            }
          : null,
      });

      const cfoMsg: ChatMessageItem = {
        id: `cfo-${Date.now()}`,
        sender: "cfo",
        text: resp.answer_markdown,
        telemetry: resp.telemetry,
        timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, cfoMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessageItem = {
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
    <div
      data-tour-id="cfo-chat-panel"
      className="bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col h-[710px] shadow-sm overflow-hidden"
    >
      {/* Hidden File Inputs for Multimodal Upload */}
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.csv,.txt,.json"
        className="hidden"
        onChange={(e) => handleFileChange(e, "document")}
      />
      <input
        ref={imgInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => handleFileChange(e, "image")}
      />
      <input
        ref={vidInputRef}
        type="file"
        accept=".mp4,.webm"
        className="hidden"
        onChange={(e) => handleFileChange(e, "video")}
      />

      {/* Header */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60">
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

        {/* Persona Switch + Help Tooltip */}
        <div className="flex items-center gap-2">
          <div
            data-tour-id="persona-selector-bar"
            className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs"
          >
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
          <ContextualHelpTooltip topicKey="persona_selector" align="right" />
        </div>
      </div>

      {/* Active History Session Banner + Contextual Memory Indicator */}
      {activeHistorySession && (
        <div className="px-4 py-2 bg-indigo-950/50 border-b border-indigo-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <FolderOpen className="w-4 h-4 text-indigo-400 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 mr-1.5">
                Sessão do Histórico Ativa:
              </span>
              <span className="font-semibold text-white">{activeHistorySession.title}</span>
              <span className="hidden sm:inline text-[11px] text-indigo-300 ml-2">
                • Memória contextual ativada no payload
              </span>
            </div>
          </div>

          {onResetHistorySession && (
            <button
              type="button"
              onClick={onResetHistorySession}
              className="text-[11px] px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1 transition shrink-0"
              title="Voltar para nova consulta limpa"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Nova Consulta</span>
            </button>
          )}
        </div>
      )}

      {/* Message List */}
      <div ref={chatListRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        {messages.map((m, idx) => {
          const isUser = m.sender === "user";
          const hasAuditedAttachment =
            m.telemetry?.attachment_audit_status &&
            m.telemetry.attachment_audit_status !== "NONE";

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
                {/* User Attachment Badge inside Chat Thread */}
                {isUser && m.attachment && (
                  <div className="mb-1.5 bg-blue-950/80 border border-blue-400/40 rounded-xl p-2 flex items-center gap-2.5 text-xs text-blue-100 shadow-xs">
                    {m.attachment.kind === "image" && m.attachment.preview_url ? (
                      <img
                        src={m.attachment.preview_url}
                        alt={m.attachment.filename}
                        className="w-10 h-10 rounded-lg object-cover border border-blue-400/40 shrink-0"
                      />
                    ) : m.attachment.kind === "video" && m.attachment.preview_url ? (
                      <video
                        src={m.attachment.preview_url}
                        className="w-10 h-10 rounded-lg object-cover border border-blue-400/40 shrink-0"
                        muted
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-blue-200" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[11px] truncate">
                        {m.attachment.filename}
                      </div>
                      <div className="text-[10px] text-blue-300 font-mono">
                        {formatFileSize(m.attachment.size_bytes)} • Anexo Multimodal
                      </div>
                    </div>
                  </div>
                )}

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
                  <div
                    data-tour-id={idx === messages.length - 1 ? "pre-push-audit-stamp" : undefined}
                    className="mt-2 bg-slate-950/90 border border-slate-800/80 rounded-lg p-2.5 text-[10px] text-slate-400 space-y-1 font-mono"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-1.5">
                      <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          🛡️ MCP: Plaid + Pluggy |{" "}
                          {hasAuditedAttachment
                            ? `Anexo Auditado: ${m.telemetry?.attachment_audit_status}`
                            : `Gatekeeper Python: ${m.telemetry?.deterministic_gatekeeper ?? "OK"}`}
                        </span>
                        <ContextualHelpTooltip
                          topicKey="pre_push_audit_stamp"
                          align="left"
                          position="top"
                        />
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
                      <span>
                        Origem: Sandbox ins_109508
                        {m.telemetry?.attachment_name
                          ? ` • 📎 ${m.telemetry.attachment_name}`
                          : ""}
                      </span>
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

        {/* Follow-up Suggestions when a History Session is loaded */}
        {activeHistorySession && activeHistorySession.followUpSuggestions.length > 0 && !loading && (
          <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-3 space-y-2">
            <div className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Continuar esta auditoria (memória de contexto ativa no payload):</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeHistorySession.followUpSuggestions.map((followUp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSend(followUp)}
                  className="text-left text-[11px] bg-slate-900/90 hover:bg-indigo-950/80 text-slate-200 hover:text-white px-3 py-1.5 rounded-lg border border-indigo-500/30 hover:border-indigo-400 transition flex items-center gap-1.5"
                >
                  <span>{followUp}</span>
                  <ArrowRight className="w-3 h-3 text-indigo-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex gap-2.5 items-center text-slate-400 text-xs">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center animate-pulse">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-2xl rounded-tl-xs flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span>Analisando fluxo de caixa, anexo multimodal e validando compliance...</span>
            </div>
          </div>
        )}
      </div>

      {/* Chips de Perguntas Rápidas + Botão 1-Clique Simular Anexo (Proposta Centrífuga.pdf) */}
      <div
        data-tour-id="quick-chips-bar"
        className="px-4 py-2 bg-slate-950/40 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" />
          Testar:
        </span>

        {/* Botão Rápido 1-Clique: Simular Anexo Multimodal */}
        <button
          type="button"
          data-tour-id="btn-simulate-multimodal"
          onClick={handleSimulateAttachment}
          disabled={loading}
          className="text-[11px] bg-indigo-950/80 hover:bg-indigo-900/90 active:scale-95 disabled:opacity-50 text-indigo-200 hover:text-white px-2.5 py-1.5 rounded-lg border border-indigo-500/40 whitespace-nowrap transition min-h-[32px] flex items-center gap-1.5 font-medium shadow-xs"
          title="Carregar anexo demonstrativo Proposta Centrífuga.pdf com 1 clique"
        >
          <Paperclip className="w-3 h-3 text-indigo-400 shrink-0" />
          <span>📎 Simular Anexo (Proposta Centrífuga.pdf)</span>
        </button>

        {QUICK_CHIPS.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(chip.prompt)}
            disabled={loading}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 active:scale-95 disabled:opacity-50 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-800 whitespace-nowrap transition min-h-[32px] flex items-center"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Preview Card do Anexo Multimodal (Exibido antes do envio) */}
      {(pendingAttachment || attachError) && (
        <div className="px-3.5 pt-2.5 pb-1 bg-slate-950/80 border-t border-slate-800/80">
          {attachError && (
            <div className="mb-2 px-3 py-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between">
              <span>⚠️ {attachError}</span>
              <button
                type="button"
                onClick={() => setAttachError(null)}
                className="text-rose-300 hover:text-white p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {pendingAttachment && (
            <div className="bg-slate-900/95 border border-indigo-500/40 rounded-xl p-2.5 flex items-center justify-between gap-3 shadow-md animate-fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                {pendingAttachment.kind === "image" && pendingAttachment.preview_url ? (
                  <img
                    src={pendingAttachment.preview_url}
                    alt={pendingAttachment.filename}
                    className="w-11 h-11 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                ) : pendingAttachment.kind === "video" && pendingAttachment.preview_url ? (
                  <video
                    src={pendingAttachment.preview_url}
                    className="w-11 h-11 rounded-lg object-cover border border-slate-700 shrink-0"
                    muted
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 flex items-center justify-center shrink-0">
                    {pendingAttachment.kind === "image" ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : pendingAttachment.kind === "video" ? (
                      <Film className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {pendingAttachment.filename}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      Pronto p/ Auditoria
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">
                    {formatFileSize(pendingAttachment.size_bytes)} • {pendingAttachment.mime_type}
                    {pendingAttachment.is_simulated ? " • Orçamento CAPEX R$ 20.000,00" : ""}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPendingAttachment(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 border border-slate-700 transition shrink-0"
                title="Remover anexo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Input Bar com Botão Multimodal '+' (44x44px) e Textarea Expansível até 4 Linhas */}
      <div
        data-tour-id="chat-input-form"
        className="p-3.5 border-t border-slate-800 bg-slate-950/70"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-end gap-2"
        >
          {/* Botão '+' Multimodal (44x44px) + Menu Discreto */}
          <div ref={attachMenuRef} className="relative shrink-0">
            <button
              type="button"
              data-tour-id="btn-multimodal-plus"
              onClick={() => setAttachMenuOpen((prev) => !prev)}
              disabled={loading}
              aria-label="Adicionar anexo multimodal (documentos, fotos ou vídeos)"
              title="Anexar Documento (.pdf, .csv, .txt, .json), Foto (.png, .jpg, .webp) ou Vídeo (.mp4, .webm)"
              className={`min-h-[44px] min-w-[44px] w-11 h-11 rounded-xl border flex items-center justify-center transition shadow-xs ${
                attachMenuOpen || pendingAttachment
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800"
              }`}
            >
              <Plus
                className={`w-5 h-5 transition-transform duration-200 ${
                  attachMenuOpen ? "rotate-45" : ""
                }`}
              />
            </button>

            {attachMenuOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-72 bg-slate-900/98 backdrop-blur-md border border-slate-700 rounded-2xl p-2 shadow-2xl z-40 space-y-1 animate-fade-in">
                <div className="px-2.5 py-1.5 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                    Anexo Multimodal (Máx. 10MB)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-800/90 transition flex items-center gap-2.5 text-xs text-slate-200"
                >
                  <div className="p-1.5 rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Documento Financeiro</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      .pdf, .csv, .txt, .json
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => imgInputRef.current?.click()}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-800/90 transition flex items-center gap-2.5 text-xs text-slate-200"
                >
                  <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Foto / Nota Fiscal / Placa</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      .png, .jpg, .jpeg, .webp
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => vidInputRef.current?.click()}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-800/90 transition flex items-center gap-2.5 text-xs text-slate-200"
                >
                  <div className="p-1.5 rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30">
                    <Film className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold">Vídeo Curto de Inspeção</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      .mp4, .webm (até 10MB)
                    </div>
                  </div>
                </button>

                <div className="pt-1 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleSimulateAttachment}
                    className="w-full text-left px-2.5 py-2 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-500/40 transition flex items-center gap-2.5 text-xs text-indigo-200"
                  >
                    <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">
                        📎 Simular Proposta Centrífuga.pdf
                      </div>
                      <div className="text-[10px] text-indigo-300">
                        Teste 1-Clique (Orçamento R$ 20.000)
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Textarea Expansível na Vertical até 4 Linhas (~104px) com Scrollbar Lateral */}
          <textarea
            ref={textareaRef}
            data-tour-id="chat-textarea-input"
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              activeHistorySession
                ? `Continue perguntando sobre "${activeHistorySession.title}"...`
                : "Pergunte sobre caixa, corte de gastos, CAPEX, cartões ou anexe um arquivo no '+'..."
            }
            disabled={loading}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs leading-5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition min-h-[44px] max-h-[104px] resize-none overflow-y-auto"
          />

          <button
            type="submit"
            disabled={(!inputText.trim() && !pendingAttachment) || loading}
            className="bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:opacity-40 text-white p-3 rounded-xl transition shadow-sm shrink-0 min-h-[44px] min-w-[44px] w-11 h-11 flex items-center justify-center"
            title="Enviar mensagem para o CFO Copilot"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
