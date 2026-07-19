import hashlib, json
from datetime import datetime
from db import get_conn

GENESIS_HASH = "0" * 64

def _last_hash(request_id):
    with get_conn() as conn:
        row = conn.execute(
            "SELECT hash FROM audit_log WHERE request_id=? ORDER BY id DESC LIMIT 1",
            (request_id,)).fetchone()
        return row["hash"] if row else GENESIS_HASH

def log_audit(request_id, step, detail):
    prev_hash = _last_hash(request_id)
    timestamp = datetime.utcnow().isoformat()
    detail_str = json.dumps(detail, sort_keys=True)

    payload = {"request_id": request_id, "step": step, "detail": detail_str,
               "timestamp": timestamp, "prev_hash": prev_hash}
    entry_hash = hashlib.sha256(
        json.dumps(payload, sort_keys=True).encode()
    ).hexdigest()

    with get_conn() as conn:
        conn.execute("""INSERT INTO audit_log
            (request_id, step, detail, timestamp, hash, prev_hash)
            VALUES (?,?,?,?,?,?)""",
            (request_id, step, detail_str, timestamp, entry_hash, prev_hash))
        conn.commit()
    return entry_hash

def get_audit_trail(request_id):
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM audit_log WHERE request_id=? ORDER BY id ASC",
            (request_id,)).fetchall()
        return [dict(r) for r in rows]

def verify_chain(request_id):
    """Recomputes each hash and confirms the chain hasn't been tampered with."""
    trail = get_audit_trail(request_id)
    expected_prev = GENESIS_HASH
    for entry in trail:
        payload = {
            "request_id": entry["request_id"], "step": entry["step"],
            "detail": entry["detail"],
            "timestamp": entry["timestamp"],
            "prev_hash": expected_prev
        }
        recomputed = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
        if recomputed != entry["hash"] or entry["prev_hash"] != expected_prev:
            return {"valid": False, "broken_at_step": entry["step"], "entry_id": entry["id"]}
        expected_prev = entry["hash"]
    return {"valid": True, "entries_verified": len(trail)}