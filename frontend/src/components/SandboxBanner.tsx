import { AlertTriangle, ShieldCheck } from "lucide-react";
import { ContextualHelpTooltip } from "./ContextualHelpTooltip";

interface Props {
  usdRate: number;
  sourceLabel: string;
}

export const SandboxBanner = ({ usdRate, sourceLabel }: Props) => {
  return (
    <div
      data-tour-id="sandbox-banner"
      className="bg-amber-950/30 border border-amber-600/30 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs shadow-sm"
    >
      <div className="flex items-center gap-2 text-amber-200">
        <div className="p-1 bg-amber-500/20 text-amber-400 rounded shrink-0">
          <AlertTriangle className="w-3.5 h-3.5" />
        </div>
        <div className="leading-tight flex flex-wrap items-center gap-1.5">
          <span>
            <span className="font-semibold text-amber-300">Ambiente de Demonstração:</span> Dados fictícios (Plaid Sandbox{" "}
            <code className="bg-amber-950/80 px-1 py-0.5 rounded text-amber-200 font-mono text-[11px]">
              ins_109508
            </code>
            ) • Cotação declarada: <strong>1 USD = R$ {usdRate.toFixed(2)}</strong> ({sourceLabel}).
          </span>
          <ContextualHelpTooltip topicKey="sandbox_banner" align="left" />
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto text-slate-400 font-mono text-[11px]">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>Open Finance Brasil (Pluggy MCP)</span>
        <ContextualHelpTooltip topicKey="mcp_pluggy_badge" align="right" />
      </div>
    </div>
  );
};
