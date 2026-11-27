/**
 * Typed HTTP client for the FastAPI backend.
 */

import type {
  ChatRequest,
  ChatResponse,
  IntelligenceDashboardResponse,
  ProactiveAlert,
  TreasuryKpiSummary,
} from "../types/api";

const API_V1 = "/api/v1";
const API_BASE = "/api";

export async function fetchTreasuryOverview(): Promise<TreasuryKpiSummary> {
  const res = await fetch(`${API_V1}/treasury/overview`);
  if (!res.ok) throw new Error(`Failed to fetch treasury overview: ${res.status}`);
  return res.json() as Promise<TreasuryKpiSummary>;
}

export async function fetchIntelligenceDashboard(): Promise<IntelligenceDashboardResponse> {
  const res = await fetch(`${API_BASE}/intelligence/dashboard`);
  if (!res.ok) throw new Error(`Failed to fetch intelligence dashboard: ${res.status}`);
  return res.json() as Promise<IntelligenceDashboardResponse>;
}

export async function runIntelligenceCycle(): Promise<{ status: string; intelligence: any; alerts: ProactiveAlert[] }> {
  const res = await fetch(`${API_BASE}/intelligence/run-cycle`, { method: "POST" });
  if (!res.ok) throw new Error(`Failed to trigger intelligence cycle: ${res.status}`);
  return res.json();
}

export async function fetchProactiveAlerts(): Promise<{ updated_at: string; alerts: ProactiveAlert[] }> {
  const res = await fetch(`${API_V1}/alerts`);
  if (!res.ok) throw new Error(`Failed to fetch proactive alerts: ${res.status}`);
  return res.json() as Promise<{ updated_at: string; alerts: ProactiveAlert[] }>;
}

export async function sendCfoChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const res = await fetch(`${API_V1}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Chat request failed: ${res.status}`);
  return res.json() as Promise<ChatResponse>;
}
