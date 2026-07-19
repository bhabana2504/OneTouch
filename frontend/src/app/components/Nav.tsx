"use client";

import { MessageSquare, CreditCard, ShieldCheck, BarChart3 } from "lucide-react";

export type View = "chat" | "card" | "audit" | "analytics";

const NAV_ITEMS: { id: View; label: string; icon: React.ElementType }[] = [
  { id: "chat", label: "Servicing Agent", icon: MessageSquare },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "audit", label: "Audit Trail", icon: ShieldCheck },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function Nav({
  active,
  onChange,
}: {
  active: View;
  onChange: (v: View) => void;
}) {
  return (
    <nav
      style={{
        width: 220,
        minHeight: "100vh",
        background: "var(--surface-black)",
        borderRight: "1px solid rgba(201,162,39,0.15)",
        padding: "32px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 18,
          letterSpacing: 1.5,
          color: "#F3F4F6",
          marginBottom: 6,
          paddingLeft: 12,
          fontWeight: 700,
        }}
      >
        OneTouch
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-body)",
            fontSize: 9,
            letterSpacing: 0.5,
            color: "var(--gold)",
            marginTop: 4,
            lineHeight: 1.3,
            textTransform: "none",
            fontWeight: 400,
          }}
        >
          American Express OneTouch Card experience and servicing portal
        </span>
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "16px 0" }} />

      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 8,
              border: "none",
              background: isActive ? "rgba(201,162,39,0.1)" : "transparent",
              color: isActive ? "var(--gold)" : "#9CA3AF",
              fontFamily: "var(--font-body)",
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: 0.3,
              cursor: "pointer",
              transition: "all 0.15s ease",
              textAlign: "left",
            }}
          >
            <Icon size={16} strokeWidth={1.6} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
