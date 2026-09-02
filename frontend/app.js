/**
 * OneTouch — Vanilla JS Application Engine
 * Handles 3D Card Physics, Servicing Agent Pipeline, and Verification
 */

document.addEventListener("DOMContentLoaded", () => {
  // Determine API base: relative path on any web host (Render, localhost, etc.), or localhost:8001 if opened via file://
  const API_BASE = window.location.protocol === "file:"
    ? "http://127.0.0.1:8001"
    : "";

  // Elements
  const revealScreen = document.getElementById("reveal-screen");
  const dashboardApp = document.getElementById("dashboard-app");
  const btnSkipIntro = document.getElementById("btn-skip-intro");
  const btnReplayUnboxing = document.getElementById("btn-replay-unboxing");
  const btnResetDemo = document.getElementById("btn-reset-demo");

  const navItems = document.querySelectorAll(".nav-item");
  const viewPanels = document.querySelectorAll(".view-panel");

  // Chat Elements
  const customerSelect = document.getElementById("customer-select");
  const chatMessages = document.getElementById("chat-messages");
  const chatInput = document.getElementById("chat-input");
  const chatSendBtn = document.getElementById("chat-send-btn");
  const quickBtns = document.querySelectorAll(".quick-btn");
  const traceTimeline = document.getElementById("trace-timeline");
  const traceRequestInfo = document.getElementById("trace-request-info");

  // 3D Card Elements
  const cardAnchor = document.getElementById("interactive-card-anchor");
  const tiltCard = document.getElementById("tilt-card");
  const interactiveCardholder = document.getElementById("interactive-cardholder");
  const revealCardholder = document.getElementById("reveal-cardholder");
  const liveCardStatus = document.getElementById("live-card-status");
  const liveCreditLimit = document.getElementById("live-credit-limit");
  const liveAnnualSpend = document.getElementById("live-annual-spend");
  const liveUtilization = document.getElementById("live-utilization");
  const liveTenure = document.getElementById("live-tenure");
  const btnQuickLock = document.getElementById("btn-quick-lock");
  const btnQuickReplace = document.getElementById("btn-quick-replace");

  // Audit Elements
  const auditReqId = document.getElementById("audit-req-id");
  const btnLoadAudit = document.getElementById("btn-load-audit");
  const btnVerifyAudit = document.getElementById("btn-verify-audit");
  const auditVerifyBanner = document.getElementById("audit-verify-banner");
  const auditList = document.getElementById("audit-list");

  // Analytics Elements
  const kpiFcr = document.getElementById("kpi-fcr");
  const kpiEsc = document.getElementById("kpi-esc");
  const kpiTotal = document.getElementById("kpi-total");
  const donutProgress = document.getElementById("donut-progress");
  const donutPercent = document.getElementById("donut-percent");
  const barToday = document.getElementById("bar-today");

  // State
  let activeCustomerId = 1;
  let activeOtp = "4821";
  let isCardFlipped = false;
  let isChatLoading = false;
  let lastRequestId = 1;

  const CUSTOMER_DATA = {
    1: { name: "CUSTOMER A", otp: "4821", limit: "$200,000", spend: "$600,000", util: "40.0%", tenure: "3.0 Years", status: "Active" },
    2: { name: "CUSTOMER B", otp: "1123", limit: "$50,000", spend: "$80,000", util: "60.0%", tenure: "0.5 Years", status: "Active" },
    3: { name: "CUSTOMER C", otp: "7765", limit: "$150,000", spend: "$300,000", util: "92.0%", tenure: "2.0 Years", status: "Active" },
  };

  // ==========================================================
  // 1. INTRO & UNBOXING TRANSITION
  // ==========================================================
  function showDashboard() {
    revealScreen.classList.add("fade-out");
    dashboardApp.classList.remove("hidden");
    setTimeout(() => {
      dashboardApp.classList.add("visible");
      loadAnalytics();
      updateCustomerCardView(activeCustomerId);
    }, 100);
  }

  // Automatic transition after intro sequence (3.2 seconds)
  const introTimer = setTimeout(showDashboard, 3200);

  btnSkipIntro.addEventListener("click", () => {
    clearTimeout(introTimer);
    showDashboard();
  });

  btnReplayUnboxing.addEventListener("click", () => {
    dashboardApp.classList.remove("visible");
    dashboardApp.classList.add("hidden");
    revealScreen.classList.remove("fade-out");
    setTimeout(showDashboard, 3400);
  });

  // ==========================================================
  // 2. NAVIGATION TABS
  // ==========================================================
  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-view");
      navItems.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      viewPanels.forEach((p) => p.classList.remove("active"));
      const activePanel = document.getElementById(`view-${view}`);
      if (activePanel) activePanel.classList.add("active");

      if (view === "analytics") loadAnalytics();
      if (view === "audit") loadAudit(auditReqId.value || lastRequestId);
    });
  });

  // ==========================================================
  // 3. INTERACTIVE 3D CARD PHYSICS & TILT
  // ==========================================================
  if (cardAnchor && tiltCard) {
    cardAnchor.addEventListener("mousemove", (e) => {
      const rect = cardAnchor.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -18;
      const rotateY = ((x - centerX) / centerX) * 18;

      const shineX = (x / rect.width) * 100;
      const shineY = (y / rect.height) * 100;

      tiltCard.style.setProperty("--card-rotate-x", `${rotateX}deg`);
      tiltCard.style.setProperty("--card-rotate-y", `${rotateY}deg`);
      tiltCard.style.setProperty("--shine-x", `${shineX}%`);
      tiltCard.style.setProperty("--shine-y", `${shineY}%`);
    });

    cardAnchor.addEventListener("mouseleave", () => {
      tiltCard.style.setProperty("--card-rotate-x", "0deg");
      tiltCard.style.setProperty("--card-rotate-y", "0deg");
      tiltCard.style.setProperty("--shine-x", "50%");
      tiltCard.style.setProperty("--shine-y", "50%");
    });

    // Flip card on click
    cardAnchor.addEventListener("click", () => {
      isCardFlipped = !isCardFlipped;
      tiltCard.classList.toggle("flipped", isCardFlipped);
    });
  }

  function updateCustomerCardView(id) {
    const data = CUSTOMER_DATA[id] || CUSTOMER_DATA[1];
    interactiveCardholder.textContent = data.name;
    revealCardholder.textContent = data.name;
    document.getElementById("card-cid").textContent = data.otp;

    liveCardStatus.textContent = data.status;
    liveCardStatus.className = `m-value ${data.status === "Active" ? "status-active" : "status-blocked"}`;
    liveCreditLimit.textContent = data.limit;
    liveAnnualSpend.textContent = data.spend;
    liveUtilization.textContent = data.util;
    liveTenure.textContent = data.tenure;
  }

  customerSelect.addEventListener("change", (e) => {
    activeCustomerId = Number(e.target.value);
    const selectedOption = e.target.selectedOptions[0];
    activeOtp = selectedOption.getAttribute("data-otp") || "4821";
    updateCustomerCardView(activeCustomerId);
  });

  // Direct Card Actions
  btnQuickLock.addEventListener("click", () => {
    const cur = CUSTOMER_DATA[activeCustomerId];
    cur.status = cur.status === "Active" ? "Locked / Frozen" : "Active";
    updateCustomerCardView(activeCustomerId);
  });

  btnQuickReplace.addEventListener("click", () => {
    chatInput.value = "I need to order an express replacement card";
    const chatTab = document.querySelector('[data-view="chat"]');
    if (chatTab) chatTab.click();
    sendChatMessage();
  });

  // ==========================================================
  // 4. SERVICING AGENT & CHAT
  // ==========================================================
  quickBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      chatInput.value = btn.getAttribute("data-text");
      sendChatMessage();
    });
  });

  chatSendBtn.addEventListener("click", sendChatMessage);
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendChatMessage();
  });

  async function sendChatMessage() {
    const text = chatInput.value.trim();
    if (!text || isChatLoading) return;

    chatInput.value = "";
    isChatLoading = true;

    // Append User Message
    appendMessage("user", "You", text);

    // Append Thinking Indicator
    const thinkingId = appendThinkingMessage();

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: activeCustomerId,
          message: text,
          otp_input: activeOtp,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP status ${response.status}`);
      }

      const data = await response.json();
      removeMessage(thinkingId);

      // Render Agent Response
      const reply =
        data.result?.explanation ||
        (data.escalated
          ? "Your request has been escalated to a human specialist with complete account history."
          : "Your request has been processed successfully.");

      appendMessage("agent", "OneTouch Concierge", reply);

      // Update Live Trace Panel
      lastRequestId = data.request_id;
      renderTrace(data);

      // Refresh Metrics in background
      loadAnalytics();
    } catch (err) {
      removeMessage(thinkingId);
      appendMessage("agent", "OneTouch Concierge", `Unable to connect to the backend servicing engine (${err.message}).`);
      console.error(err);
    } finally {
      isChatLoading = false;
    }
  }

  function appendMessage(role, author, text) {
    const msg = document.createElement("div");
    msg.className = `message ${role}-msg`;
    msg.innerHTML = `
      <div class="msg-author">${author}</div>
      <div class="msg-bubble">${escapeHtml(text)}</div>
    `;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
  }

  function appendThinkingMessage() {
    const id = "thinking-" + Date.now();
    const msg = document.createElement("div");
    msg.id = id;
    msg.className = "message agent-msg";
    msg.innerHTML = `
      <div class="msg-author">OneTouch Concierge</div>
      <div class="msg-bubble" style="color: var(--ivory-dim); font-style: italic;">Evaluating intent and rules...</div>
    `;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
  }

  function removeMessage(id) {
    const elem = document.getElementById(id);
    if (elem) elem.remove();
  }

  function renderTrace(data) {
    traceRequestInfo.textContent = `Request ID: #${data.request_id} · Intent: ${data.intent || "unknown"}`;
    traceTimeline.innerHTML = "";

    if (!data.trace || data.trace.length === 0) {
      traceTimeline.innerHTML = `<div class="trace-empty-state"><p>No trace entries available.</p></div>`;
      return;
    }

    data.trace.forEach((step) => {
      const isEsc = step.step === "Escalated to Human Agent" || data.escalated;
      const card = document.createElement("div");
      card.className = `trace-step-card ${isEsc ? "escalated" : ""}`;
      
      const detailStr = typeof step.detail === "string" ? step.detail : JSON.stringify(step.detail);
      card.innerHTML = `
        <div class="trace-step-header">
          <span>${escapeHtml(step.step)}</span>
          <span style="color: ${isEsc ? 'var(--signal-red)' : 'var(--gold)'}; font-size: 11px;">✓</span>
        </div>
        <div class="trace-step-detail">${escapeHtml(detailStr)}</div>
      `;
      traceTimeline.appendChild(card);
    });

    if (data.escalated) {
      const escBanner = document.createElement("div");
      escBanner.className = "trace-step-card escalated";
      escBanner.innerHTML = `
        <div class="trace-step-header" style="color: var(--signal-red);">Escalated to Human Agent</div>
        <div class="trace-step-detail">Full audit context handed off to human tier.</div>
      `;
      traceTimeline.appendChild(escBanner);
    }
  }

  // ==========================================================
  // 5. AUDIT TRAIL & HASH VERIFICATION
  // ==========================================================
  btnLoadAudit.addEventListener("click", () => loadAudit(auditReqId.value));
  btnVerifyAudit.addEventListener("click", () => verifyAudit(auditReqId.value));

  async function loadAudit(requestId) {
    if (!requestId) return;
    auditReqId.value = requestId;
    auditVerifyBanner.classList.add("hidden");
    auditList.innerHTML = `<div class="audit-empty">Loading audit records for #${requestId}...</div>`;

    try {
      const res = await fetch(`${API_BASE}/audit/${requestId}`);
      if (!res.ok) throw new Error("Audit fetch failed");
      const records = await res.json();

      if (!records || records.length === 0) {
        auditList.innerHTML = `<div class="audit-empty">No audit records found for Request ID #${requestId}.</div>`;
        return;
      }

      auditList.innerHTML = "";
      records.forEach((r) => {
        const card = document.createElement("div");
        card.className = "audit-entry-card";
        const dateStr = new Date(r.timestamp).toLocaleTimeString();
        card.innerHTML = `
          <div class="audit-entry-head">
            <span class="audit-entry-step">${escapeHtml(r.step)}</span>
            <span class="audit-entry-time">${dateStr}</span>
          </div>
          <div class="audit-entry-detail">${escapeHtml(r.detail)}</div>
          <div class="audit-entry-hash">SHA-256: ${escapeHtml(r.hash)}</div>
        `;
        auditList.appendChild(card);
      });
    } catch (err) {
      auditList.innerHTML = `<div class="audit-empty" style="color: var(--signal-red);">Failed to retrieve audit trail records.</div>`;
      console.error(err);
    }
  }

  async function verifyAudit(requestId) {
    if (!requestId) return;
    try {
      const res = await fetch(`${API_BASE}/audit/${requestId}/verify`);
      const result = await res.json();

      auditVerifyBanner.classList.remove("hidden", "success", "error");
      if (result.valid) {
        auditVerifyBanner.classList.add("success");
        auditVerifyBanner.innerHTML = `
          <strong>&#10004; Cryptographic Chain Verified:</strong>
          <span>All ${result.entries_verified || 0} hash links are tamper-evident and integral.</span>
        `;
      } else {
        auditVerifyBanner.classList.add("error");
        auditVerifyBanner.innerHTML = `
          <strong>&#9888; Integrity Check Failed:</strong>
          <span>Chain break detected at step: ${escapeHtml(result.broken_at_step || "Unknown")}</span>
        `;
      }
    } catch (err) {
      console.error(err);
    }
  }

  // ==========================================================
  // 6. ANALYTICS & METRICS
  // ==========================================================
  async function loadAnalytics() {
    try {
      const res = await fetch(`${API_BASE}/metrics`);
      if (!res.ok) return;
      const data = await res.json();

      const fcr = data.first_contact_resolution_rate || 0;
      const esc = data.escalation_rate || 0;
      const total = data.total_requests || 0;

      kpiFcr.textContent = `${fcr}%`;
      kpiEsc.textContent = `${esc}%`;
      kpiTotal.textContent = total;

      // Update Donut Chart
      donutPercent.textContent = `${fcr}%`;
      const circumference = 314.16; // 2 * PI * 50
      const offset = circumference - (fcr / 100) * circumference;
      donutProgress.style.strokeDashoffset = offset;

      // Update Today Bar
      if (barToday) {
        const heightPct = Math.min(100, Math.max(25, total * 15 + 20));
        barToday.style.height = `${heightPct}%`;
      }
    } catch (err) {
      console.warn("Metrics unavailable:", err);
    }
  }

  // ==========================================================
  // 7. DEMO DATA RESET
  // ==========================================================
  btnResetDemo.addEventListener("click", async () => {
    try {
      await fetch(`${API_BASE}/reset-demo`, { method: "POST" });
      alert("Demo data successfully reset to clean baseline.");
      loadAnalytics();
      loadAudit(1);
    } catch (err) {
      alert("Reset failed.");
    }
  });

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
