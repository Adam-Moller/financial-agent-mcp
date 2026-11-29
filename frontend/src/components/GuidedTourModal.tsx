import { useState, useEffect } from "react";
import {
  Compass,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Database,
  History,
  Bell,
  MessageSquare,
  CheckCircle2,
  HelpCircle,
  Paperclip,
} from "lucide-react";

export interface MainTourStep {
  stepNumber: number;
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  targetTourIds: string[];
  /**
   * "bottom" places the floating tour card in the bottom-right corner (for top/middle targets).
   * "top" places the floating tour card in the upper area of the screen so it NEVER covers
   * buttons or inputs located at the bottom of the screen (such as the '+' Multimodal button).
   */
  cardVerticalPosition: "top" | "bottom";
}

export const MAIN_TOUR_STEPS: MainTourStep[] = [
  {
    stepNumber: 1,
    id: "step-mcp-origins",
    badge: "Passo 1 de 5 • Arquitetura MCP & Governança",
    title: "Origem dos Dados MCP (Plaid STDIO & Pluggy HTTP)",
    description:
      "No topo da tela e no Banner de Sandbox você acompanha os servidores MCP conectados em tempo real. Todos os números em USD da instituição Sandbox ins_109508 são convertidos para BRL (PTAX R$ 5,85) com paridade matemática e ícones '?' explicativos.",
    highlights: [
      "Badge Plaid: Connected (STDIO Local • Contas, Cartões e 90 dias de Transações)",
      "Badge Pluggy: Connected (Streamable HTTP • Open Finance Brasil B3/Tesouro)",
      "Banner Sandbox Transparente com código ins_109508 e ícones '?' de micro-documentação",
    ],
    targetTourIds: [
      "badge-mcp-plaid",
      "badge-mcp-pluggy",
      "sandbox-banner",
      "help-tooltip-mcp_plaid_badge",
      "help-tooltip-sandbox_banner",
    ],
    cardVerticalPosition: "bottom",
  },
  {
    stepNumber: 2,
    id: "step-audit-history",
    badge: "Passo 2 de 5 • Memória Contextual & 1-Clique",
    title: "Histórico de Consultas & 6 Auditorias Recentes",
    description:
      "Na barra lateral esquerda (estilo Gemini Sidebar, recolhível no Desktop e via Drawer 'Histórico (6)' no Mobile), você acessa 6 auditorias reais pré-populadas (United Airlines, KFC vs. Starbucks, Tectra Inc, Uber vs. Madison Bicycle, Folha Gusto Pay e Centrífuga R$ 20k).",
    highlights: [
      "Clique em qualquer um dos 6 cards para abrir a conversa auditada instantaneamente no chat",
      "Ao enviar uma nova pergunta, o histórico da sessão é enviado no payload (history_context) para o Agente CFO manter total coerência",
      "Botão '+ Nova Consulta CFO' para iniciar uma investigação financeira limpa a qualquer momento",
    ],
    targetTourIds: [
      "history-sidebar-desktop",
      "btn-mobile-history",
      "btn-toggle-history-desktop",
      "btn-new-audit-session",
    ],
    cardVerticalPosition: "bottom",
  },
  {
    stepNumber: 3,
    id: "step-executive-loop1",
    badge: "Passo 3 de 5 • Vigilância Proativa & Indicadores",
    title: "Indicadores Plaid, Botões de Ação & Vigilância Loop 1",
    description:
      "O Painel Executivo consolida Caixa & Passivo, Câmbio & Alocação, Centros de Custo e os Relatórios JSON do Loop 1. O Sino no topo exibe alertas proativos gerados sem intervenção humana pelos 3 agentes assíncronos.",
    highlights: [
      "Sino de Alertas Loop 1: abre a Central de Alertas com botão 'Analisar com CFO'",
      "Acordeões interativos com botões diretos: 'Auditar', 'Simular Alocação' e 'Gerar 3 Tabelas'",
      "Botão '⚡ Rodar Ciclo de Vigilância': dispara um novo ciclo assíncrono dos agentes em background",
    ],
    targetTourIds: [
      "btn-alerts-bell",
      "executive-panel-cash",
      "executive-panel-allocation",
      "executive-panel-cost-centers",
      "executive-panel-reports",
      "btn-run-loop1-cycle",
    ],
    cardVerticalPosition: "bottom",
  },
  {
    stepNumber: 4,
    id: "step-cfo-chat-guard",
    badge: "Passo 4 de 5 • Loop 2 & Compliance & Risk Guard",
    title: "Chat CFO, Seletor de Perfil & Selo Compliance Guard",
    description:
      "No cabeçalho e nas respostas do painel central você controla a esteira de 4 Agentes do Loop 2. Alterne entre o Modo Executivo/Didático e o Modo Técnico/CFO e confira o Selo de Auditoria Pré-Push abaixo de cada parecer.",
    highlights: [
      "Seletor de Perfil: adapta a resposta entre linguagem didática ou quantitativa/CFO",
      "Selo de Auditoria Pré-Push: atesta aprovação pelo Gatekeeper Python e pelo Compliance & Risk Guard",
      "Rastreabilidade completa com latência em ms, origem Sandbox ins_109508 e cotação PTAX",
    ],
    targetTourIds: [
      "cfo-chat-panel",
      "persona-selector-bar",
      "pre-push-audit-stamp",
    ],
    cardVerticalPosition: "bottom",
  },
  {
    stepNumber: 5,
    id: "step-multimodal-plus-input",
    badge: "Passo 5 de 5 • Anexo Multimodal (+) & Input Expansível",
    title: "Botão '+' Multimodal, Simulador PDF & Input de 4 Linhas",
    description:
      "Na parte inferior do chat (totalmente livre abaixo deste card posicionado no topo!), você encontra o botão '+' (44×44px) para anexar documentos, fotos ou vídeos, o chip '📎 Simular Anexo (Proposta Centrífuga.pdf)' e a caixa de texto expansível até 4 linhas.",
    highlights: [
      "Botão '+' Multimodal (embaixo à esquerda): anexa PDFs, CSVs, JSON, fotos (.png/.jpg) e vídeos (.mp4/.webm até 10MB) com preview instantâneo",
      "Botão '📎 Simular Anexo (Proposta Centrífuga.pdf)': testa a auditoria multimodal de CAPEX com 1 clique",
      "Input Box Expansível: cresce verticalmente até 4 linhas com barra de rolagem lateral para textos longos",
    ],
    targetTourIds: [
      "btn-multimodal-plus",
      "btn-simulate-multimodal",
      "chat-textarea-input",
      "chat-input-form",
    ],
    cardVerticalPosition: "top",
  },
];

interface GuidedTourProps {
  isOpen: boolean;
  currentStepIndex: number;
  onSelectStep: (idx: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const GuidedTourModal = ({
  isOpen,
  currentStepIndex,
  onSelectStep,
  onNext,
  onPrev,
  onClose,
}: GuidedTourProps) => {
  const step = MAIN_TOUR_STEPS[currentStepIndex] ?? MAIN_TOUR_STEPS[0];

  // Apply visual spotlight ring to matching data-tour-id elements
  useEffect(() => {
    const highlightedElements: HTMLElement[] = [];

    if (isOpen && step) {
      step.targetTourIds.forEach((tourId, idx) => {
        const els = document.querySelectorAll<HTMLElement>(`[data-tour-id="${tourId}"]`);
        els.forEach((el) => {
          el.classList.add(
            "ring-2",
            "ring-amber-400",
            "shadow-[0_0_25px_rgba(251,191,36,0.45)]",
            "transition-all",
            "duration-300",
            "z-20"
          );
          highlightedElements.push(el);
          // Smooth scroll to the first visible highlighted element
          if (idx === 0 && el.offsetParent !== null) {
            el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        });
      });
    }

    return () => {
      highlightedElements.forEach((el) => {
        el.classList.remove(
          "ring-2",
          "ring-amber-400",
          "shadow-[0_0_25px_rgba(251,191,36,0.45)]",
          "z-20"
        );
      });
    };
  }, [isOpen, currentStepIndex, step]);

  if (!isOpen) return null;

  const getStepIcon = (num: number) => {
    if (num === 1) return <Database className="w-4 h-4 text-amber-400" />;
    if (num === 2) return <History className="w-4 h-4 text-indigo-400" />;
    if (num === 3) return <Bell className="w-4 h-4 text-emerald-400" />;
    if (num === 4) return <MessageSquare className="w-4 h-4 text-blue-400" />;
    return <Paperclip className="w-4 h-4 text-amber-300" />;
  };

  // When the highlighted target is at the bottom of the screen (like the '+' button & chat input),
  // move the explanatory card to the TOP of the viewport so it never covers the button!
  const positionClasses =
    step.cardVerticalPosition === "top"
      ? "top-16 right-4 left-4 sm:left-auto sm:w-[440px]"
      : "bottom-4 right-4 left-4 sm:left-auto sm:w-[440px]";

  return (
    <div
      className={`fixed ${positionClasses} z-50 transition-all duration-300 animate-fade-in`}
      role="dialog"
      aria-label="Tour Guiado Interativo"
    >
      <div className="bg-slate-900/98 backdrop-blur-md border-2 border-amber-500/60 rounded-2xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.85)] text-slate-100 space-y-3">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-lg">
              <Compass className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 block">
                {step.badge}
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-white leading-tight">
                {step.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 transition shrink-0"
            title="Fechar ou pular tour guiado"
          >
            Pular tour
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed">{step.description}</p>

        {/* Bullet Highlights */}
        <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-2.5 space-y-1.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            {getStepIcon(step.stepNumber)}
            <span>
              {step.cardVerticalPosition === "top"
                ? "Elementos destacados na parte inferior da tela (livres abaixo):"
                : "Elementos destacados na tela agora:"}
            </span>
          </div>
          <ul className="space-y-1">
            {step.highlights.map((item, idx) => (
              <li
                key={idx}
                className="text-[11px] text-slate-300 flex items-start gap-1.5 leading-snug"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Progress Dots & Navigation Controls */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            {MAIN_TOUR_STEPS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => onSelectStep(idx)}
                aria-label={`Ir para passo ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === currentStepIndex
                    ? "w-6 bg-amber-400"
                    : "w-2 bg-slate-700 hover:bg-slate-500"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onPrev}
              disabled={currentStepIndex === 0}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 disabled:opacity-40 text-xs text-slate-200 flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>

            {currentStepIndex < MAIN_TOUR_STEPS.length - 1 ? (
              <button
                onClick={onNext}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition shadow-sm"
              >
                <span>Próximo</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition shadow-sm"
              >
                <span>Concluir Tour</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Sub-Tour Automático Contextual para todas as telas, pop-ups, modais e drawers que abrem.
 * Explica o que é exibido na nova tela e como o usuário deve navegar pelas informações.
 */
export interface SubTourStepItem {
  title: string;
  instruction: string;
}

export type SubTourScreenType = "history_panel" | "alerts_modal" | "mobile_financial_drawer";

const SUB_TOUR_DEFINITIONS: Record<
  SubTourScreenType,
  {
    headerBadge: string;
    steps: SubTourStepItem[];
  }
> = {
  history_panel: {
    headerBadge: "Guia do Histórico de Consultas",
    steps: [
      {
        title: "1. Conversas Auditadas Clicáveis (1-Clique)",
        instruction:
          "Cada card abaixo representa uma auditoria real sobre os dados da Plaid (United Airlines, KFC, Tectra Inc, Madison Bicycle, Folha Gusto Pay e Centrífuga R$ 20k). Clique em qualquer card para carregar a conversa completa no chat.",
      },
      {
        title: "2. Memória Contextual Contínua no Payload",
        instruction:
          "Ao abrir uma consulta anterior no chat, você pode clicar nas sugestões de continuidade ou digitar novas perguntas: o histórico é enviado automaticamente no payload (history_context) para o Agente CFO responder com total coerência!",
      },
    ],
  },
  alerts_modal: {
    headerBadge: "Guia da Central de Alertas (Loop 1)",
    steps: [
      {
        title: "1. Como ler os Alertas Assíncronos",
        instruction:
          "Estes alertas foram gerados em background pelos 3 agentes do Loop 1 (Câmbio/Macro, Alocação de Liquidez e Auditoria de Centros de Custo) ao detectar riscos ou anomalias na base MCP.",
      },
      {
        title: "2. Injeção Direta no Chat CFO",
        instruction:
          "Clique no botão 'Analisar com CFO' dentro de qualquer alerta para fechar este pop-up e injetar o contexto do alerta diretamente no chat interativo para simulação de decisão.",
      },
    ],
  },
  mobile_financial_drawer: {
    headerBadge: "Guia do Painel Financeiro & Loop 1",
    steps: [
      {
        title: "1. Navegação pelos Acordeões Financeiros",
        instruction:
          "Toque nos títulos de Caixa & Passivo, Câmbio & Alocação, Centros de Custo ou Relatórios Loop 1 para expandir ou recolher os indicadores convertidos pela PTAX R$ 5,85.",
      },
      {
        title: "2. Botões de Auditoria em 1 Clique",
        instruction:
          "Use os botões 'Auditar', 'Simular Alocação com CFO', 'Gerar 3 Tabelas no Chat' ou '⚡ Rodar Ciclo de Vigilância' para acionar análises profundas imediatamente.",
      },
    ],
  },
};

interface SubTourBannerProps {
  screenType: SubTourScreenType;
  compact?: boolean;
}

export const ContextualSubTourBanner = ({
  screenType,
  compact = false,
}: SubTourBannerProps) => {
  const [minimized, setMinimized] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const def = SUB_TOUR_DEFINITIONS[screenType];
  const currentStep = def.steps[stepIdx] ?? def.steps[0];

  if (minimized) {
    return (
      <div className="px-2.5 py-1.5 bg-indigo-950/40 border border-indigo-500/30 rounded-lg flex items-center justify-between text-[11px] text-indigo-300">
        <span className="flex items-center gap-1.5 font-medium truncate">
          <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{def.headerBadge}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            setStepIdx(0);
            setMinimized(false);
          }}
          className="text-[10px] font-semibold text-amber-300 hover:text-amber-200 underline shrink-0 ml-2"
        >
          Ver guia desta tela
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-amber-500/40 rounded-xl p-2.5 text-xs space-y-1.5 shadow-md animate-fade-in">
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1 font-semibold">
          <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
          {def.headerBadge} ({stepIdx + 1}/{def.steps.length})
        </span>
        <button
          type="button"
          onClick={() => setMinimized(true)}
          className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800/80"
          title="Ocultar guia desta tela"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      <div className="space-y-0.5">
        <h5 className="text-[11px] font-bold text-white">{currentStep.title}</h5>
        <p
          className={`text-[11px] text-slate-300 leading-snug ${
            compact ? "line-clamp-3" : ""
          }`}
        >
          {currentStep.instruction}
        </p>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
        <div className="flex items-center gap-1">
          {def.steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStepIdx(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIdx ? "w-4 bg-amber-400" : "w-1.5 bg-slate-700"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {stepIdx > 0 && (
            <button
              type="button"
              onClick={() => setStepIdx((p) => p - 1)}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              Anterior
            </button>
          )}
          {stepIdx < def.steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((p) => p + 1)}
              className="text-[10px] px-2 py-0.5 rounded bg-amber-500/90 hover:bg-amber-400 text-slate-950 font-semibold flex items-center gap-0.5"
            >
              <span>Como usar</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold"
            >
              Entendi
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
