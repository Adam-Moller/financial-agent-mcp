/**
 * Typed HTTP client for the FastAPI backend (`/api/v1`).
 * Zero credentials or third-party tokens ever reside in the frontend.
 */

import type { ChatRequest, ChatResponse, ProactiveAlert, TreasuryKpiSummary } from "../types/api";

const API_BASE = "/api/v1";

export async function fetchTreasuryOverview(): Promise<TreasuryKpiSummary> {
  const res = await fetch(`${API_BASE}/treasury/overview`);
  if (!res.ok) throw new Error(`Failed to fetch treasury overview: ${res.status}`);
  return res.json() as Promise<TreasuryKpiSummary>;
}

export async function fetchProactiveAlerts(): Promise<{ updated_at: string; alerts: ProactiveAlert[] }> {
  const res = await fetch(`${API_BASE}/alerts`);
  if (!res.ok) throw new Error(`Failed to fetch proactive alerts: ${res.status}`);
  return res.json() as Promise<{ updated_at: string; alerts: ProactiveAlert[] }>;
}

export async function triggerSurveillanceCycle(): Promise<{ updated_at: string; alerts: ProactiveAlert[] }> {
  const res = await fetch(`${API_BASE}/alerts/run-cycle`, { method: "POST" });
  if (!res.ok) throw new Error(`Failed to trigger surveillance cycle: ${res.status}`);
  return res.json() as Promise<{ updated_at: string; alerts: ProactiveAlert[] }>;
}

export async function sendCfoChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Chat request failed: ${res.status}`);
  return res.json() as Promise<ChatResponse>;
}
