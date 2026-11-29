/**
 * Strict TypeScript contracts mirroring backend/schemas/ and API responses.
 */

export type PersonaProfile = "DIDATICO_EXECUTIVO" | "TECNICO_QUANT";
export type AuditorVerdictStatus = "APPROVED" | "REJECTED";
export type AttachmentKind = "document" | "image" | "video";
export type AttachmentAuditStatus = "OK" | "BLOCKED" | "NONE";

export interface ChatAttachmentPayload {
  filename: string;
  mime_type: string;
  size_bytes: number;
  kind: AttachmentKind;
  text_content?: string | null;
  base64_data?: string | null;
  is_simulated?: boolean;
  preview_url?: string | null;
}

export interface FxConversionMeta {
  base_currency: "USD";
  target_currency: "BRL";
  usd_brl_rate: number;
  source_label: string;
  as_of: string;
}

export interface CostCenterSummary {
  cost_center: string;
  transaction_count: number;
  total_outflow_usd: number;
  total_outflow_brl: number;
  share_of_spend_pct: number;
}

export interface TreasuryKpiSummary {
  operating_cash_usd: number;
  operating_cash_brl: number;
  liquidity_reserve_usd: number;
  liquidity_reserve_brl: number;
  investment_allocation_usd: number;
  investment_allocation_brl: number;
  corporate_card_debt_usd: number;
  corporate_card_debt_brl: number;
  net_liquidity_usd: number;
  net_liquidity_brl: number;
  total_30d_outflows_usd: number;
  total_30d_outflows_brl: number;
  fx_meta: FxConversionMeta;
  cost_centers: CostCenterSummary[];
}

export interface ProactiveAlert {
  alert_id: string;
  cycle_id: string;
  created_at: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  category: "LIQUIDATION_RISK" | "CAPEX_OPPORTUNITY" | "MACRO_FX_SHOCK" | "SPEND_ANOMALY";
  title: string;
  summary: string;
  suggested_chat_prompt: string;
  acknowledged: boolean;
}

export interface TelemetryStamp {
  session_id: string;
  mcp_sources: string[];
  deterministic_gatekeeper: "OK" | "BLOCKED";
  cara_cracha_auditor: AuditorVerdictStatus;
  auditor_attempts: number;
  persona_profile: PersonaProfile;
  llm_provider: string;
  usd_brl_rate: number;
  latency_ms: number;
  attachment_audit_status?: AttachmentAuditStatus;
  attachment_name?: string | null;
}

export interface ChatHistoryMessage {
  sender: "user" | "cfo";
  text: string;
}

export interface ChatMessageItem {
  id: string;
  sender: "user" | "cfo";
  text: string;
  telemetry?: TelemetryStamp;
  timestamp: string;
  attachment?: ChatAttachmentPayload | null;
}

export interface AuditSessionPreset {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  categoryTag: string;
  amountLabel: string;
  updatedAt: string;
  followUpSuggestions: string[];
  messages: ChatMessageItem[];
}

export interface ChatRequest {
  session_id: string;
  message: string;
  persona: PersonaProfile;
  triggered_alert_id?: string | null;
  history_context?: ChatHistoryMessage[];
  attachment?: ChatAttachmentPayload | null;
}

export interface ChatResponse {
  session_id: string;
  answer_markdown: string;
  telemetry: TelemetryStamp;
}

export interface IntelligenceReportItem {
  agent_name: string;
  status: string;
  headline: string;
  analysis: string;
  recommendation: string;
  [key: string]: any;
}

export interface IntelligenceDashboardResponse {
  kpis: TreasuryKpiSummary;
  cost_centers: CostCenterSummary[];
  accounts_summary: {
    total_accounts: number;
    operating_cash_brl: number;
    operating_cash_usd: number;
    liquidity_reserve_brl: number;
    liquidity_reserve_usd: number;
    corporate_card_debt_brl: number;
    corporate_card_debt_usd: number;
    net_liquidity_brl: number;
    net_liquidity_usd: number;
  };
  intelligence: {
    cycle_id: string;
    generated_at: string;
    cycle_number: number;
    fx_rate_applied: number;
    fx_source: string;
    executive_summary: string;
    reports: {
      macro_fx: IntelligenceReportItem;
      allocation_liquidity: IntelligenceReportItem;
      cost_centers_capex: IntelligenceReportItem;
    };
  };
  proactive_alerts: ProactiveAlert[];
}
