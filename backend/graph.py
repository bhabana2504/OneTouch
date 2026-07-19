from typing import TypedDict, Optional
from langgraph.graph import StateGraph, END
from db import get_customer, update_customer, update_request
from audit import log_audit
from rules import check_fee_waiver, check_credit_limit_increase, check_lost_card
from llm import classify_intent_llm, generate_explanation_llm, verify_otp

class AgentState(TypedDict):
    request_id: int
    customer_id: int
    message: str
    otp_input: Optional[str]
    intent: Optional[str]
    confidence: Optional[float]
    identity_verified: bool
    action_result: Optional[dict]
    escalated: bool
    escalation_reason: Optional[str]
    trace: list

def classify_node(state: AgentState) -> AgentState:
    result = classify_intent_llm(state["message"])
    state["intent"] = result["intent"]
    state["confidence"] = result["confidence"]
    log_audit(state["request_id"], "intent_classified", result)
    state["trace"].append({"step": "Intent Detected", "detail": result["intent"]})
    return state

def verify_identity_node(state: AgentState) -> AgentState:
    customer = get_customer(state["customer_id"])
    verified = state.get("otp_input") == customer["otp"]
    state["identity_verified"] = verified
    log_audit(state["request_id"], "identity_verification", {"verified": verified})
    state["trace"].append({"step": "Identity Verified", "detail": verified})
    return state

def route_after_verification(state: AgentState) -> str:
    if not state["identity_verified"]:
        return "escalate"
    if state["confidence"] < 0.6 or state["intent"] == "unknown":
        return "escalate"
    return state["intent"]  # "fee_waiver" | "credit_limit_increase" | "lost_card"

def fee_waiver_node(state: AgentState) -> AgentState:
    customer = get_customer(state["customer_id"])
    approved, reason = check_fee_waiver(customer)
    explanation = generate_explanation_llm(reason)
    if approved:
        log_audit(state["request_id"], "fee_waived", {"reason": reason})
    log_audit(state["request_id"], "rule_evaluated", {"approved": approved, "reason": reason})
    state["action_result"] = {"approved": approved, "explanation": explanation}
    state["trace"].append({"step": "Business Rules Checked", "detail": reason})
    return state

def credit_limit_node(state: AgentState) -> AgentState:
    customer = get_customer(state["customer_id"])
    requested = 200000  # parse from message in a fuller build
    approved, status, reason = check_credit_limit_increase(customer, requested)
    state["trace"].append({"step": "Business Rules Checked", "detail": reason})
    if status == "escalate":
        state["escalated"] = True
        state["escalation_reason"] = reason
        log_audit(state["request_id"], "escalation_triggered", {"reason": reason})
        return state
    if approved:
        update_customer(state["customer_id"], credit_limit=requested)
        log_audit(state["request_id"], "limit_updated", {"new_limit": requested})
    explanation = generate_explanation_llm(reason)
    state["action_result"] = {"approved": approved, "explanation": explanation}
    return state

def lost_card_node(state: AgentState) -> AgentState:
    customer = get_customer(state["customer_id"])
    eligible, reason = check_lost_card(customer)
    if eligible:
        update_customer(state["customer_id"], card_status="blocked")
        log_audit(state["request_id"], "card_blocked", {"reason": reason})
        log_audit(state["request_id"], "replacement_ordered", {"tracking": "TRK123456"})
    state["action_result"] = {"approved": eligible, "explanation": reason}
    state["trace"].append({"step": "Action Executed", "detail": reason})
    return state

def notify_node(state: AgentState) -> AgentState:
    log_audit(state["request_id"], "customer_notified", {"channel": "SMS"})
    state["trace"].append({"step": "Customer Notified", "detail": "SMS sent"})
    return state

def escalate_node(state: AgentState) -> AgentState:
    customer = get_customer(state["customer_id"])
    handoff_summary = {
        "customer": customer["name"],
        "message": state["message"],
        "intent_detected": state.get("intent"),
        "confidence": state.get("confidence"),
        "identity_verified": state.get("identity_verified"),
        "reason_for_escalation": state.get("escalation_reason", "low confidence or requires manual review"),
    }
    log_audit(state["request_id"], "escalated_to_human", handoff_summary)
    state["escalated"] = True
    state["action_result"] = {"escalated": True, "handoff_summary": handoff_summary}
    state["trace"].append({"step": "Escalated to Human Agent", "detail": handoff_summary})
    return state
def route_after_credit_check(state: AgentState) -> str:
    return "escalate" if state.get("escalated") else "notify"
def build_graph():
    graph = StateGraph(AgentState)
    graph.add_node("classify", classify_node)
    graph.add_node("verify_identity", verify_identity_node)
    graph.add_node("fee_waiver", fee_waiver_node)
    graph.add_node("credit_limit_increase", credit_limit_node)
    graph.add_node("lost_card", lost_card_node)
    graph.add_node("notify", notify_node)
    graph.add_node("escalate", escalate_node)

    graph.set_entry_point("classify")
    graph.add_edge("classify", "verify_identity")
    graph.add_conditional_edges("verify_identity", route_after_verification, {
        "fee_waiver": "fee_waiver",
        "credit_limit_increase": "credit_limit_increase",
        "lost_card": "lost_card",
        "escalate": "escalate",
    })
    graph.add_edge("fee_waiver", "notify")
    graph.add_conditional_edges("credit_limit_increase", route_after_credit_check, {
        "notify": "notify",
        "escalate": "escalate",
    })
    graph.add_edge("lost_card", "notify")
    graph.add_edge("notify", END)
    graph.add_edge("escalate", END)

    return graph.compile()