import { AlertTriangle, ShieldCheck } from "lucide-react";

interface Props {
  usdRate: number;
  sourceLabel: string;
}

export const SandboxBanner: React.FC<Props> = ({ usdRate, sourceLabel }) => {
  return (
    <div className="bg-amber-950/40 border border-amber-600/30 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-sm">
      <div className="flex items-center gap-2.5 text-amber-200">
        <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div>
          <span className="font-semibold text-amber-300">Ambiente de Demonstração &amp; Testes:</span>{" "}
          Operando com dados sintéticos auditados do <strong className="text-white">Plaid Sandbox (`ins_109508`)</strong> e documentação oficial via <strong className="text-white">Pluggy MCP</strong>.
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto text-slate-300">
        <span className="bg-slate-900/90 border border-slate-700/60 px-2.5 py-1 rounded-md font-mono text-[11px] text-emerald-400 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          1 USD = R$ {usdRate.toFixed(2)} ({sourceLabel})
        </span>
      </div>
    </div>
  );
};
