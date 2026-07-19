"use client";

import { useState } from "react";
import { sendChat, ChatResponse } from "../lib/api";

type Message = { role: "user" | "agent"; text: string };

const CUSTOMERS = [
  { id: 1, label: "Customer A · OTP 4821" },
  { id: 2, label: "Customer B · OTP 1123" },
  { id: 3, label: "Customer C · OTP 7765" },
];

export default function ChatPanel({
  onResponse,
}: {
  onResponse: (res: ChatResponse) => void;
}) {
  const [customerId, setCustomerId] = useState(1);
  const [otp, setOtp] = useState("4821");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "agent", text: "Hello — how can I help with your account today?" },
  ]);
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!input.trim() || loading) return;
    const userText = input;
    setMessages((m) => [...m, { role: "user", text: userText }]);
    setInput("");
    setLoading(true);
    try {
      const res = await sendChat(customerId, userText, otp);
      onResponse(res);
      const reply =
        res.result?.explanation ||
        (res.result?.escalated
          ? "I've escalated this to a human specialist with full context — they'll follow up shortly."
          : "Done.");
      setMessages((m) => [...m, { role: "agent", text: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "agent", text: "Something went wrong reaching the servicing backend." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        maxWidth: 560,
      }}
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <select
          value={customerId}
          onChange={(e) => {
            const id = Number(e.target.value);
            setCustomerId(id);
            setOtp(CUSTOMERS.find((c) => c.id === id)?.label.split("OTP ")[1] || "");
          }}
          style={selectStyle}
        >
          {CUSTOMERS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginBottom: 16,
          paddingRight: 4,
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "80%",
              background:
                m.role === "user" ? "var(--steel)" : "var(--panel-bg)",
              color: "var(--ivory)",
              padding: "10px 14px",
              borderRadius: 12,
              border: m.role === "agent" ? "1px solid var(--panel-border)" : "none",
              fontSize: 14,
              lineHeight: 1.5,
              fontFamily: "var(--font-body)",
            }}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{ color: "var(--ivory-dim)", fontSize: 13, fontStyle: "italic" }}>
            thinking…
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="e.g. I lost my card yesterday"
          style={inputStyle}
        />
        <button onClick={handleSend} disabled={loading} style={sendButtonStyle}>
          Send
        </button>
      </div>
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  background: "var(--panel-bg)",
  border: "1px solid var(--panel-border)",
  color: "var(--ivory)",
  borderRadius: 8,
  padding: "8px 10px",
  fontFamily: "var(--font-mono)",
  fontSize: 12,
  outline: "none",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  background: "var(--panel-bg)",
  border: "1px solid var(--panel-border)",
  color: "var(--ivory)",
  borderRadius: 10,
  padding: "12px 14px",
  fontFamily: "var(--font-body)",
  fontSize: 14,
  outline: "none",
};

const sendButtonStyle: React.CSSProperties = {
  background: "var(--gold)",
  color: "#FFFFFF",
  border: "none",
  borderRadius: 10,
  padding: "0 20px",
  fontFamily: "var(--font-body)",
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer",
};
