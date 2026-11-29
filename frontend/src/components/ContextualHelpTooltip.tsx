import { useState, useRef, useEffect } from "react";
import { HelpCircle, X, Database } from "lucide-react";

export interface HelpTopicContent {
  title: string;
  description: string;
  sourceLabel: string;
  sourceBadgeColor?: "emerald" | "blue" | "indigo" | "amber" | "purple";
}

export const CONTEXTUAL_HELP_TOPICS: Record<string, HelpTopicContent> = {
  mcp_plaid_badge: {
    title: "Servidor MCP Plaid (STDIO Local)",
    description:
      "Conecta-se via protocolo STDIO local ao Sandbox oficial da Plaid para extrair saldos bancários, cartões corporativos e 90 dias de transações auditáveis.",
    sourceLabel: "Origem: Plaid Sandbox ins_109508 (USD → BRL PTAX R$ 5,85)",
    sourceBadgeColor: "emerald",
  },
  mcp_pluggy_badge: {
    title: "Servidor MCP Pluggy (Open Finance Brasil)",
    description:
      "Integração via Streamable HTTP com o ecossistema Open Finance Brasil (Itens, Conectores B3/Tesouro e contas locais) para conciliação híbrida.",
    sourceLabel: "Origem: Pluggy MCP Server HTTP + Cotações PTAX Referenciais",
    sourceBadgeColor: "blue",
  },
  sandbox_banner: {
    title: "Governança & Transparência de Dados Sandbox",
    description:
      "Garante paridade matemática e rigor contábil convertendo a base em dólar da instituição ins_109508 pela taxa PTAX declarada de R$ 5,85 sem alucinação.",
    sourceLabel: "Origem: Barreira Determinística Python + Plaid ins_109508",
    sourceBadgeColor: "amber",
  },
  loop1_alerts_bell: {
    title: "Central de Alertas Proativos (Loop 1)",
    description:
      "Notificações geradas autonomamente em background quando os agentes detectam desvios de orçamento, risco cambial ou oportunidades de CAPEX.",
    sourceLabel: "Origem: Loop 1 Market Watcher (3 Agentes Assíncronos)",
    sourceBadgeColor: "indigo",
  },
  history_sidebar: {
    title: "Histórico de Consultas & Auditorias Recentes",
    description:
      "Armazena 6 auditorias financeiras completas pré-validadas. Clique em qualquer card para carregar a conversa no chat e continuar perguntando com memória contextual.",
    sourceLabel: "Origem: Sessões Auditadas Plaid ins_109508 + Memória Contextual CFO",
    sourceBadgeColor: "indigo",
  },
  cash_liability_kpi: {
    title: "Indicadores de Caixa & Passivo Corporativo",
    description:
      "Consolida disponibilidade imediata (Checking/Savings), reserva de liquidez (Money Market/CD) e passivo exigível em cartões de crédito corporativos.",
    sourceLabel: "Origem: Plaid STDIO get_accounts (Sandbox ins_109508)",
    sourceBadgeColor: "blue",
  },
  fx_allocation_kpi: {
    title: "Câmbio & Alocação de Liquidez",
    description:
      "Monitora aportes recorrentes em Certificado de Depósito (CD DEPOSIT de US$ 1.000/mês) e protege o poder de compra do caixa contra volatilidade cambial.",
    sourceLabel: "Origem: Plaid Transactions + Loop 1 Agente Macro & Câmbio",
    sourceBadgeColor: "emerald",
  },
  cost_centers_kpi: {
    title: "Auditoria de Centros de Custo & Fornecedores",
    description:
      "Agrupa 90 dias de saídas por categoria e fornecedor (Gusto Pay, United Airlines, Tectra Inc, KFC, Madison Bicycle) para identificar cortes de OPEX.",
    sourceLabel: "Origem: Plaid STDIO get_transactions + Motor Determinístico Python",
    sourceBadgeColor: "purple",
  },
  loop1_reports_kpi: {
    title: "Relatórios de Vigilância Assíncrona (Loop 1)",
    description:
      "Pareceres técnicos em JSON gerados pelos 3 agentes de background (Macro/FX, Liquidez e Auditoria de Centros de Custo/CAPEX) a cada ciclo de vigilância.",
    sourceLabel: "Origem: Loop 1 Asynchronous Workers + Dados MCP Plaid/Pluggy",
    sourceBadgeColor: "indigo",
  },
  persona_selector: {
    title: "Seletor de Perfil Comunicacional (Didático vs. Técnico)",
    description:
      "Alterna a resposta do Copiloto CFO entre explicações executivas claras (Modo Didático) e análises quantitativas com jargão de tesouraria (Modo Técnico/CFO).",
    sourceLabel: "Origem: Agente Comunicador Adaptativo (Loop 2 Pipeline)",
    sourceBadgeColor: "blue",
  },
  pre_push_audit_stamp: {
    title: "Selo de Auditoria Pré-Push (Compliance & Risk Guard)",
    description:
      "Comprova que os números e anexos multimodais da resposta foram validados em Python (Gatekeeper) e aprovados pelo Compliance & Risk Guard antes da exibição.",
    sourceLabel: "Origem: Gatekeeper Python + Compliance & Risk Guard (Plaid + Pluggy)",
    sourceBadgeColor: "emerald",
  },
};

interface Props {
  topicKey: keyof typeof CONTEXTUAL_HELP_TOPICS | string;
  align?: "left" | "right" | "center";
  position?: "top" | "bottom";
  className?: string;
}

export const ContextualHelpTooltip = ({
  topicKey,
  align = "left",
  position = "bottom",
  className = "",
}: Props) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const topic = CONTEXTUAL_HELP_TOPICS[topicKey] ?? {
    title: "Informação Contextual MCP",
    description:
      "Indicador auditado em tempo real pela arquitetura de dois loops com dados estruturados.",
    sourceLabel: "Origem: Plaid STDIO (ins_109508) + Pluggy HTTP MCP",
    sourceBadgeColor: "blue",
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [open]);

  const badgeColors: Record<string, string> = {
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    blue: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    indigo: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    amber: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    purple: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  };

  const alignClasses =
    align === "right"
      ? "right-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0";

  const posClasses = position === "top" ? "bottom-full mb-2" : "top-full mt-2";

  return (
    <div
      ref={containerRef}
      data-tour-id={`help-tooltip-${topicKey}`}
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => {
        if (window.innerWidth >= 1024) setOpen(true);
      }}
      onMouseLeave={() => {
        if (window.innerWidth >= 1024) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`Ajuda sobre ${topic.title}`}
        title={topic.title}
        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all shrink-0 ${
          open
            ? "bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/60"
            : "bg-slate-800/90 hover:bg-slate-700 text-slate-400 hover:text-amber-300 border border-slate-700/80"
        }`}
      >
        <HelpCircle className="w-3 h-3" />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 ${posClasses} ${alignClasses} w-72 sm:w-80 bg-slate-900/98 backdrop-blur-md border border-slate-700/90 rounded-xl p-3 shadow-2xl shadow-black/80 text-left animate-fade-in`}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h5 className="text-[11px] font-bold text-slate-100 leading-tight">
              {topic.title}
            </h5>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              className="text-slate-400 hover:text-white p-0.5 rounded lg:hidden"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <p className="text-[11px] text-slate-300 leading-snug mb-2 font-normal">
            {topic.description}
          </p>

          <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-mono ${
              badgeColors[topic.sourceBadgeColor ?? "blue"]
            }`}
          >
            <Database className="w-3 h-3 shrink-0" />
            <span className="truncate">{topic.sourceLabel}</span>
          </div>
        </div>
      )}
    </div>
  );
};
