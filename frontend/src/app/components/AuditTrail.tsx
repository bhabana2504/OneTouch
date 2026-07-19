"use client";

import { useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { getAuditTrail, verifyAuditChain, AuditEntry } from "../lib/api";

export default function AuditTrail() {
  const [requestId, setRequestId] = useState("");
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    entries_verified?: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLoad() {
    if (!requestId) return;
    setLoading(true);
    setVerifyResult(null);
    try {
      const data = await getAuditTrail(Number(requestId));
      setEntries(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (!requestId) return;
    const res = await verifyAuditChain(Number(requestId));
    setVerifyResult(res);
  }

  return (
    <div style={{ maxWidth: 700 }}>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 22,
          color: "var(--ivory)",
          marginBottom: 4,
        }}
      >
        Audit Trail
      </div>
      <div
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 13,
          color: "var(--ivory-dim)",
          marginBottom: 20,
        }}
      >
        Every decision, hash-chained and independently verifiable.
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={requestId}
          onChange={(e) => setRequestId(e.target.value)}
          placeholder="request_id, e.g. 3"
          style={{
            background: "var(--panel-bg)",
            border: "1px solid var(--panel-border)",
            color: "var(--ivory)",
            borderRadius: 8,
            padding: "10px 14px",
            fontFamily: "var(--font-mono)",
            fontSize: 13,
            width: 160,
            outline: "none",
          }}
        />
        <button onClick={handleLoad} style={btnStyle}>
          Load
        </button>
        <button onClick={handleVerify} style={{ ...btnStyle, background: "transparent", border: "1px solid var(--gold)", color: "var(--gold)" }}>
          Verify Integrity
        </button>
      </div>

      {verifyResult && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 20,
            background: verifyResult.valid ? "rgba(184,142,20,0.1)" : "var(--signal-red-soft)",
            color: verifyResult.valid ? "var(--gold)" : "var(--signal-red)",
            fontSize: 13,
            fontFamily: "var(--font-body)",
          }}
        >
          {verifyResult.valid ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
          {verifyResult.valid
            ? `Chain verified — ${verifyResult.entries_verified} entries, no tampering detected`
            : "Chain integrity check failed"}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {loading && <div style={{ color: "var(--ivory-dim)" }}>Loading…</div>}
        {entries.map((e) => (
          <div
            key={e.id}
            style={{
              background: "var(--panel-bg)",
              border: "1px solid var(--panel-border)",
              borderRadius: 8,
              padding: "10px 14px",
              boxShadow: "0 2px 12px -2px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600, color: "var(--ivory)" }}>
                {e.step}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ivory-dim)" }}>
                {new Date(e.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--gold)", marginTop: 6, wordBreak: "break-all" }}>
              hash: {e.hash.slice(0, 24)}…
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: "var(--gold)",
  color: "var(--surface-black)",
  border: "none",
  borderRadius: 8,
  padding: "0 16px",
  fontFamily: "var(--font-body)",
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer",
};
