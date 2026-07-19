const API_BASE = "http://127.0.0.1:8001";

export type ChatResponse = {
  request_id: number;
  intent: string;
  escalated: boolean;
  result: {
    approved?: boolean;
    explanation?: string;
    escalated?: boolean;
    handoff_summary?: Record<string, unknown>;
  };
  trace: { step: string; detail: unknown }[];
};

export async function sendChat(
  customerId: number,
  message: string,
  otpInput: string
): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_id: customerId,
      message,
      otp_input: otpInput,
    }),
  });
  if (!res.ok) throw new Error(`Chat request failed: ${res.status}`);
  return res.json();
}

export type AuditEntry = {
  id: number;
  request_id: number;
  step: string;
  detail: string;
  timestamp: string;
  hash: string;
  prev_hash: string;
};

export async function getAuditTrail(requestId: number): Promise<AuditEntry[]> {
  const res = await fetch(`${API_BASE}/audit/${requestId}`);
  if (!res.ok) throw new Error(`Audit fetch failed: ${res.status}`);
  return res.json();
}

export async function verifyAuditChain(
  requestId: number
): Promise<{ valid: boolean; entries_verified?: number; broken_at_step?: string }> {
  const res = await fetch(`${API_BASE}/audit/${requestId}/verify`);
  if (!res.ok) throw new Error(`Verify failed: ${res.status}`);
  return res.json();
}

export async function getMetrics(): Promise<{
  first_contact_resolution_rate: number;
  escalation_rate: number;
  total_requests: number;
}> {
  const res = await fetch(`${API_BASE}/metrics`);
  if (!res.ok) throw new Error(`Metrics fetch failed: ${res.status}`);
  return res.json();
}
