"use client";

import { CheckCircle2, XCircle, Circle } from "lucide-react";
import { ChatResponse } from "../lib/api";

export default function TracePanel({ response }: { response: ChatResponse | null }) {
  return (
    <div
      style={{
        background: "var(--panel-bg)",
        border: "1px solid var(--panel-border)",
        borderRadius: 14,
        padding: 24,
        minWidth: 320,
        height: "100%",
        boxShadow: "0 4px 20px -2px rgba(0,0,0,0.05)",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 15,
          color: "var(--ivory)",
          marginBottom: 4,
        }}
      >
        Agent Trace
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--ivory-dim)",
          marginBottom: 20,
        }}
      >
        {response ? `request_id: ${response.request_id}` : "waiting for request…"}
      </div>

      {!response && (
        <div style={{ color: "var(--ivory-dim)", fontSize: 13 }}>
          Send a message to see the pipeline execute step by step.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {response?.trace.map((t, i) => {
          const isEscalation = t.step === "Escalated to Human Agent";
          return (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              {isEscalation ? (
                <XCircle size={16} color="var(--signal-red)" style={{ marginTop: 2 }} />
              ) : (
                <CheckCircle2 size={16} color="var(--gold)" style={{ marginTop: 2 }} />
              )}
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--ivory)",
                  }}
                >
                  {t.step}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "var(--ivory-dim)",
                    marginTop: 2,
                    maxWidth: 260,
                    wordBreak: "break-word",
                  }}
                >
                  {typeof t.detail === "string" ? t.detail : JSON.stringify(t.detail)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {response?.escalated && (
        <div
          style={{
            marginTop: 20,
            padding: "10px 12px",
            background: "var(--signal-red-soft)",
            border: "1px solid rgba(178,58,46,0.3)",
            borderRadius: 8,
            color: "var(--signal-red)",
            fontSize: 12,
            fontFamily: "var(--font-body)",
          }}
        >
          Escalated — handed off with complete context
        </div>
      )}
    </div>
  );
}
