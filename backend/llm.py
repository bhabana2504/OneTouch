import os, json

GROQ_KEY = os.environ.get("GROQ_API_KEY")

if GROQ_KEY:
    from openai import OpenAI
    client = OpenAI(
        api_key=GROQ_KEY,
        base_url="https://api.groq.com/openai/v1",
    )
    MODEL = "llama-3.3-70b-versatile"
else:
    client = None
    MODEL = None

def classify_intent_llm(message: str) -> dict:
    if client:
        try:
            prompt = f"""Classify this banking customer request into exactly one intent.

Intents: lost_card, fee_waiver, credit_limit_increase, unknown

Message: "{message}"

Respond ONLY with JSON, no other text: {{"intent": "...", "confidence": 0.0-1.0}}"""

            resp = client.chat.completions.create(
                model=MODEL,
                max_tokens=100,
                temperature=0,
                messages=[{"role": "user", "content": prompt}],
            )
            text = resp.choices[0].message.content.strip()
            text = text.strip("```json").strip("```").strip()
            return json.loads(text)
        except Exception as e:
            print(f"Groq API call failed: {e}. Falling back to rule-based classification.")
    
    # Fallback rule-based classification
    msg = message.lower()
    intent = "unknown"
    confidence = 0.5
    
    if any(x in msg for x in ["lost", "stolen", "missing", "block", "replace", "card"]):
        if any(x in msg for x in ["lost", "stolen", "block", "replace", "fraud"]):
            intent = "lost_card"
            confidence = 0.95
    if any(x in msg for x in ["fee", "waive", "waiver", "charge", "refund", "annual"]):
        intent = "fee_waiver"
        confidence = 0.95
    if any(x in msg for x in ["limit", "increase", "raise", "more credit", "credit line"]):
        intent = "credit_limit_increase"
        confidence = 0.95
        
    return {"intent": intent, "confidence": confidence}

def generate_explanation_llm(rule_reason: str) -> str:
    if client:
        try:
            prompt = f"""Rewrite this internal banking rule outcome as a clear, empathetic
1-2 sentence explanation for a customer. Keep the specific numbers. Don't invent new facts.

Rule outcome: "{rule_reason}"

Respond with only the explanation text, nothing else."""

            resp = client.chat.completions.create(
                model=MODEL,
                max_tokens=150,
                temperature=0.3,
                messages=[{"role": "user", "content": prompt}],
            )
            return resp.choices[0].message.content.strip()
        except Exception as e:
            print(f"Groq API call failed: {e}. Falling back to default explanation.")
            
    # Fallback explanation
    return rule_reason

def verify_otp(customer, otp_input):
    return customer["otp"] == otp_input