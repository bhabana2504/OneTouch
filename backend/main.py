import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from db import init_db, create_request, update_request
from audit import get_audit_trail, verify_chain
from graph import build_graph

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

init_db()
agent_graph = build_graph()

class ChatRequest(BaseModel):
    customer_id: int
    message: str
    otp_input: str = ""

@app.post("/chat")
def chat(req: ChatRequest):
    request_id = create_request(req.customer_id, req.message)
    initial_state = {
        "request_id": request_id, "customer_id": req.customer_id,
        "message": req.message, "otp_input": req.otp_input,
        "identity_verified": False, "escalated": False, "trace": [],
    }
    final_state = agent_graph.invoke(initial_state)
    update_request(request_id, status="escalated" if final_state["escalated"] else "resolved")
    return {
        "request_id": request_id,
        "intent": final_state.get("intent"),
        "escalated": final_state["escalated"],
        "result": final_state.get("action_result"),
        "trace": final_state["trace"],
    }
@app.post("/reset-demo")
def reset_demo():
    from db import get_conn
    with get_conn() as conn:
        conn.execute("UPDATE customers SET card_status='active' WHERE id=1")
        conn.execute("UPDATE customers SET credit_limit=50000 WHERE id=2")
        conn.execute("UPDATE customers SET credit_limit=150000 WHERE id=3")
        conn.execute("DELETE FROM audit_log")
        conn.execute("DELETE FROM requests")
        conn.commit()
    return {"status": "reset complete"}
@app.get("/audit/{request_id}")
def audit_trail(request_id: int):
    return get_audit_trail(request_id)

@app.get("/audit/{request_id}/verify")
def verify(request_id: int):
    return verify_chain(request_id)

@app.get("/metrics")
def metrics():
    from db import get_conn
    with get_conn() as conn:
        total = conn.execute("SELECT COUNT(*) c FROM requests").fetchone()["c"]
        resolved = conn.execute("SELECT COUNT(*) c FROM requests WHERE status='resolved'").fetchone()["c"]
        escalated = conn.execute("SELECT COUNT(*) c FROM requests WHERE status='escalated'").fetchone()["c"]
    fcr = round(resolved / total * 100, 1) if total else 0
    esc_rate = round(escalated / total * 100, 1) if total else 0
    return {"first_contact_resolution_rate": fcr, "escalation_rate": esc_rate, "total_requests": total}

# Mount static HTML/CSS/JS frontend
frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")