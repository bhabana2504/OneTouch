import os
import sqlite3
from contextlib import contextmanager

DB_PATH = os.environ.get("DB_PATH", "bankos.db")

def init_db():
    db_dir = os.path.dirname(DB_PATH)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY, name TEXT, dob TEXT, phone TEXT,
        otp TEXT, card_status TEXT, credit_limit REAL,
        annual_spend REAL, tenure_years REAL, utilization REAL
    )""")
    c.execute("""CREATE TABLE IF NOT EXISTS requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER,
        message TEXT, intent TEXT, confidence REAL, status TEXT,
        created_at TEXT
    )""")
    c.execute("""CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT, request_id INTEGER,
        step TEXT, detail TEXT, timestamp TEXT,
        hash TEXT, prev_hash TEXT
    )""")
    conn.commit()

    # seed 3 demo customers if empty
    c.execute("SELECT COUNT(*) FROM customers")
    if c.fetchone()[0] == 0:
        c.executemany("""INSERT INTO customers
            (id, name, dob, phone, otp, card_status, credit_limit, annual_spend, tenure_years, utilization)
            VALUES (?,?,?,?,?,?,?,?,?,?)""", [
            (1, "Customer A", "1990-01-01", "9990001111", "4821", "active", 200000, 600000, 3, 0.4),
            (2, "Customer B", "1998-05-10", "9990002222", "1123", "active", 50000, 80000, 0.5, 0.6),
            (3, "Customer C", "1993-03-15", "9990003333", "7765", "active", 150000, 300000, 2, 0.92),
        ])
        conn.commit()
    conn.close()

@contextmanager
def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def get_customer(customer_id):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM customers WHERE id=?", (customer_id,)).fetchone()
        return dict(row) if row else None

def update_customer(customer_id, **fields):
    with get_conn() as conn:
        set_clause = ", ".join(f"{k}=?" for k in fields)
        conn.execute(f"UPDATE customers SET {set_clause} WHERE id=?",
                     (*fields.values(), customer_id))
        conn.commit()

def create_request(customer_id, message):
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO requests (customer_id, message, status, created_at) VALUES (?,?,?,datetime('now'))",
            (customer_id, message, "in_progress"))
        conn.commit()
        return cur.lastrowid

def update_request(request_id, **fields):
    with get_conn() as conn:
        set_clause = ", ".join(f"{k}=?" for k in fields)
        conn.execute(f"UPDATE requests SET {set_clause} WHERE id=?", (*fields.values(), request_id))
        conn.commit()