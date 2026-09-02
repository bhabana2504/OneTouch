# OneTouch - End-to-end Bank Servicing Portal

OneTouch is a premium, modern bank servicing portal and automation engine. It combines a cinematic 3D card unboxing entry experience with a state-of-the-art conversational AI agent orchestrated by LangGraph, deterministic business rules, and a tamper-evident cryptographic audit trail.
###### Live preview :- https://onetouch-cdt7.onrender.com/

---

## System Architecture

```mermaid
graph LR
    subgraph Client [Frontend: Next.js & React]
        UI["React UI Dashboard"]
        API_C["API Client (api.ts)"]
    end

    subgraph Server [Backend: FastAPI & Python]
        API_S["REST Endpoints (main.py)"]
        Engine["LangGraph Orchestrator (graph.py)"]
        LLM["LLM Service (llm.py)"]
        Rules["Rules Engine (rules.py)"]
        Audit["Audit Chain (audit.py)"]
    end

    subgraph Data ["Data & Services"]
        DB[("SQLite: bankos.db")]
        Groq["Groq API (Llama 3.3 70B)"]
    end

    UI --> API_C
    API_C -->|HTTP POST/GET| API_S
    API_S --> Engine
    Engine --> LLM
    Engine --> Rules
    Engine --> Audit
    LLM -->|REST API| Groq
    Engine --> DB
    Audit --> DB
```

---

## Agent Pipeline Flowchart

```mermaid
graph TD
    User([Customer]) -->|Sends Message| API["FastAPI /chat"]
    API -->|Starts Request| Graph["LangGraph Agent Pipeline"]
    Graph --> Node1["Classify Intent <br/> (Llama 3.3 70B)"]
    Node1 --> Node2["Verify Identity <br/> (OTP Validation)"]
    Node2 -->|Valid OTP| CondRoute{"Route Intent"}
    Node2 -->|Invalid OTP| Esc["Escalate to Human Agent"]
    
    CondRoute -->|fee_waiver| RulesFee["Rules Engine: Fee Waiver"]
    CondRoute -->|credit_limit_increase| RulesLimit["Rules Engine: Credit Limit"]
    CondRoute -->|lost_card| RulesLost["Rules Engine: Lost Card"]
    CondRoute -->|unknown / low confidence| Esc
    
    RulesFee -->|Check Spend & Tenure| ActionFee["Apply Waiver / Generate LLM Explanation"]
    RulesLimit -->|Check Utilization & Threshold| ActionLimit["Auto-Approve / Escalate"]
    RulesLost -->|Check Card Status| ActionLost["Block Card / Order Replacement"]
    
    ActionFee --> Notify["Notify Customer via SMS"]
    ActionLimit -->|Approved| Notify
    ActionLimit -->|Requires Manual Review| Esc
    ActionLost --> Notify
    
    Notify --> Log["Log to Audit Trail <br/> (SHA-256 Hash Chain)"]
    Esc --> Log
    Log -->|Updates Status| DB[("SQLite: bankos.db")]
    Log --> Res([Return Response to Client])
```

---

## Core Features (Implemented)

- **Conversational AI Agent**: Natural language interface for customer service requests, powered by LLM-based intent classification.
- **Multi-Intent Support**: Handles fee waivers, credit limit increases, and lost/stolen card reporting through a single conversational interface.
- **LangGraph-Orchestrated Pipeline**: Classify $\to$ Verify Identity $\to$ Apply Business Rules $\to$ Execute Action $\to$ Notify $\to$ Log, with conditional routing at each stage.
- **Deterministic Business Rules Engine**: Transparent, auditable eligibility logic (not LLM-decided) for consistent, explainable outcomes.
- **Explainable AI Decisions**: Every approval or rejection includes a specific, numbers-based explanation (e.g., exact utilization %, spend thresholds) rather than a generic accept/reject.
- **Verifiable, Tamper-Evident Audit Trail**: Hash-chained logging where every action's integrity can be independently re-verified via a `/verify` endpoint.
- **Escalation with Complete Context**: Automatically hands off to a human agent with full conversation history, verification status, and reason for escalation when confidence is low or manual review is required.
- **Live Agent Trace Panel**: Real-time visualization of each pipeline step as it executes.
- **Analytics Dashboard**: First-contact resolution rate, escalation rate, and total requests handled.
- **Identity Verification**: OTP-based customer authentication before any action is taken.
- **Custom 3D Card Reveal Experience**: Cinematic onboarding animation transitioning into the main servicing dashboard.

---

## Tech Stack

- **Frontend**: HTML5, CSS3 (3D Transforms & Keyframes), Vanilla JavaScript / TypeScript, Next.js 16, React 19
- **Backend**: FastAPI (Python 3.11+)
- **Orchestration**: LangGraph
- **LLM**: Groq API (Llama 3.3 70B) with rule-based fallback
- **Database**: SQLite
- **Audit Integrity**: SHA-256 hash chaining

---

## Getting Started


### Click Launcher (Easiest)
Double-click the **`start.bat`** file located in the root directory. It automatically launches the server and opens the application in your default browser at:
> 🔗 **http://localhost:8001**

### 1. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure the environment variable:
   ```bash
   # Windows (PowerShell)
   $env:GROQ_API_KEY="your_groq_api_key_here"

   # Unix/macOS
   export GROQ_API_KEY="your_groq_api_key_here"
   ```
4. Start the server on port `8001`:
   ```bash
   python -m uvicorn main:app --port 8001
   ```

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install the node modules:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to **`http://localhost:3000`** to view the app.

---

## Roadmap / Future Enhancements

- Card management view with live status-reflective 3D card visualization.
- Dedicated escalation inbox for human agent handoff.
- Sentiment-based auto-escalation for frustrated/urgent requests.
- Additional intents: address change, damaged card replacement, reward point redemption.
- Multilingual support (Hindi, Assamese, Bengali, Tamil, etc.).
- Voice-based interaction.
- Document upload with OCR (e.g., damaged card photo, address proof).
- Drag-and-drop no-code workflow builder for business rule configuration.
- Enterprise SaaS/API licensing model for white-label deployment across banking, insurance, telecom.
