"use client";

import { useState } from "react";
import Nav, { View } from "../components/Nav";
import ChatPanel from "../components/ChatPanel";
import TracePanel from "../components/TracePanel";
import AuditTrail from "../components/AuditTrail";
import AnalyticsDashboard from "../components/AnalyticsDashboard";
import { ChatResponse } from "../lib/api";
import { Wifi } from "lucide-react";
import "../components/card.css";

export default function Dashboard() {
  const [view, setView] = useState<View>("chat");
  const [lastResponse, setLastResponse] = useState<ChatResponse | null>(null);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)", overflow: "hidden", position: "relative" }}>
      <Nav active={view} onChange={setView} />

      {/* Ambient background card watermark for visual continuation from reveal page */}
      <div
        style={{
          position: "absolute",
          right: "-80px",
          bottom: "-40px",
          width: 500,
          height: 320,
          opacity: 0.12,
          pointerEvents: "none",
          zIndex: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1500,
          transformStyle: "preserve-3d",
        }}
      >
        <div className="card" style={{ transform: "rotateX(25deg) rotateY(-35deg) rotateZ(5deg)" }}>
          {/* Front Face */}
          <div className="card-face card-front">
            <div className="card-shine" />
            <div className="card-noise" />
            <div className="card-strip" />

            <div className="card-top">
              <div className="brand-mark" aria-label="american express mark">
                <span className="ring ring-a" />
                <span className="ring ring-b" />
              </div>
              <div className="brand-name">american express</div>
            </div>

            <div className="card-number">
              <span>4032</span>
              <span>7782</span>
              <span>0824</span>
              <span>6661</span>
            </div>

            <div className="card-bottom">
              <div className="card-holder">JIMMY SULLIVAN</div>
              <div className="card-icons">
                <div className="chip">
                  <div className="chip-lines" />
                </div>
                <Wifi className="wifi" strokeWidth={1.4} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main style={{ flex: 1, padding: 40, zIndex: 1, position: "relative" }}>
        {view === "chat" && (
          <div style={{ display: "flex", gap: 32, height: "calc(100vh - 80px)" }}>
            <ChatPanel onResponse={setLastResponse} />
            <TracePanel response={lastResponse} />
          </div>
        )}

        {view === "card" && (
          <div style={{ color: "var(--ivory)", fontFamily: "var(--font-display)", fontSize: 20 }}>
            Card management view — coming next.
          </div>
        )}

        {view === "audit" && <AuditTrail />}
        {view === "analytics" && <AnalyticsDashboard />}
      </main>
    </div>
  );
}
