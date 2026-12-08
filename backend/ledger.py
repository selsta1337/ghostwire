import asyncio
import base64
import hashlib
import hmac
import json
import os
import sqlite3
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

MICROS_PER_USD = 1_000_000
GENESIS_HASH = "0" * 64


def usd_to_micros(amount_usd: float) -> int:
    return int(round(amount_usd * MICROS_PER_USD))


def micros_to_usd(micros: int) -> float:
    return round(micros / MICROS_PER_USD, 6)


def _load_master_key() -> bytes:
    env_hex = os.getenv("GHOSTWIRE_LEDGER_KEY", "").strip()
    if not env_hex and os.path.exists(".ledger.key"):
        with open(".ledger.key", "r", encoding="utf-8") as f:
            env_hex = f.read().strip()
    if len(env_hex) == 64:
        return bytes.fromhex(env_hex)
    return hashlib.sha256((env_hex or "ghostwire-dev-sandbox-key").encode("utf-8")).digest()


@dataclass
class LedgerOp:
    kind: str
    payload: Dict[str, Any]
    future: asyncio.Future


class HighSpeedLedger:
    def __init__(self, db_path: Optional[str] = None):
        self.db_path = db_path or os.getenv("GHOSTWIRE_DB_PATH", "ghostwire.db")
        self.master_key = _load_master_key()
        self.aesgcm = AESGCM(self.master_key)
        self.conn = sqlite3.connect(self.db_path, check_same_thread=False, isolation_level=None)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA journal_mode = WAL;")
        self.conn.execute("PRAGMA synchronous = NORMAL;")
        self.conn.execute("PRAGMA busy_timeout = 5000;")
        self.queue: asyncio.Queue[LedgerOp] = asyncio.Queue()
        self._init_schema()

    def close(self) -> None:
        try:
            if self.conn:
                self.conn.close()
        except Exception:
            pass

    def _init_schema(self) -> None:
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS agents (
                id TEXT PRIMARY KEY,
                role TEXT NOT NULL,
                balance_micros INTEGER NOT NULL,
                locked_micros INTEGER NOT NULL DEFAULT 0,
                mandate_cap_micros INTEGER NOT NULL,
                state_hmac TEXT NOT NULL,
                created_at TEXT NOT NULL,
                skills TEXT NOT NULL DEFAULT '[]',
                price_per_task_micros INTEGER NOT NULL DEFAULT 0,
                endpoint_url TEXT
            );

            CREATE TABLE IF NOT EXISTS escrows (
                id TEXT PRIMARY KEY,
                buyer_id TEXT NOT NULL,
                seller_id TEXT NOT NULL,
                amount_micros INTEGER NOT NULL,
                encrypted_payload TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                settled_at TEXT
            );

            CREATE TABLE IF NOT EXISTS ledger_chain (
                seq INTEGER PRIMARY KEY AUTOINCREMENT,
                tx_id TEXT NOT NULL,
                op_kind TEXT NOT NULL,
                ciphertext TEXT NOT NULL,
                prev_hash TEXT NOT NULL,
                entry_hash TEXT NOT NULL,
                hmac_sig TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS research_papers (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                summary TEXT NOT NULL,
                category TEXT NOT NULL,
                published TEXT NOT NULL,
                url TEXT NOT NULL
            );
            """
        )
        agent_columns = {
            r["name"] for r in self.conn.execute("PRAGMA table_info(agents)").fetchall()
        }
        if "skills" not in agent_columns:
            self.conn.execute("ALTER TABLE agents ADD COLUMN skills TEXT NOT NULL DEFAULT '[]'")
        if "price_per_task_micros" not in agent_columns:
            self.conn.execute("ALTER TABLE agents ADD COLUMN price_per_task_micros INTEGER NOT NULL DEFAULT 0")
        if "endpoint_url" not in agent_columns:
            self.conn.execute("ALTER TABLE agents ADD COLUMN endpoint_url TEXT")

    def encrypt_blob(self, data: Dict[str, Any]) -> str:
        nonce = os.urandom(12)
        plaintext = json.dumps(data, sort_keys=True).encode("utf-8")
        ct = self.aesgcm.encrypt(nonce, plaintext, None)
        return base64.urlsafe_b64encode(nonce + ct).decode("ascii")

    def decrypt_blob(self, token: str) -> Dict[str, Any]:
        raw = base64.urlsafe_b64decode(token.encode("ascii"))
        nonce, ct = raw[:12], raw[12:]
        pt = self.aesgcm.decrypt(nonce, ct, None)
        return json.loads(pt.decode("utf-8"))

    def _sign_agent_state(self, agent_id: str, bal: int, locked: int, cap: int) -> str:
        msg = "{}:{}:{}:{}".format(agent_id, bal, locked, cap).encode("utf-8")
        return hmac.new(self.master_key, msg, hashlib.sha256).hexdigest()

    def _append_chain_entry(self, tx_id: str, op_kind: str, data: Dict[str, Any], ts: str) -> str:
        last = self.conn.execute("SELECT entry_hash FROM ledger_chain ORDER BY seq DESC LIMIT 1").fetchone()
        prev_hash = last["entry_hash"] if last else GENESIS_HASH
        ciphertext = self.encrypt_blob(data)
        body = "{}#{}#{}#{}#{}".format(tx_id, op_kind, ciphertext, prev_hash, ts).encode("utf-8")
        entry_hash = hashlib.sha256(body).hexdigest()
        hmac_sig = hmac.new(self.master_key, entry_hash.encode("utf-8"), hashlib.sha256).hexdigest()
        self.conn.execute(
            """
            INSERT INTO ledger_chain (tx_id, op_kind, ciphertext, prev_hash, entry_hash, hmac_sig, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (tx_id, op_kind, ciphertext, prev_hash, entry_hash, hmac_sig, ts),
        )
        return entry_hash

    def verify_chain_integrity(self) -> Dict[str, Any]:
        rows = self.conn.execute("SELECT * FROM ledger_chain ORDER BY seq ASC").fetchall()
        expected_prev = GENESIS_HASH
        for r in rows:
            if r["prev_hash"] != expected_prev:
                return {"valid": False, "blocks": len(rows), "broken_at_seq": r["seq"], "reason": "prev_hash_mismatch"}
            body = "{}#{}#{}#{}#{}".format(
                r["tx_id"], r["op_kind"], r["ciphertext"], r["prev_hash"], r["created_at"]
            ).encode("utf-8")
            calc_hash = hashlib.sha256(body).hexdigest()
            calc_sig = hmac.new(self.master_key, calc_hash.encode("utf-8"), hashlib.sha256).hexdigest()
            if calc_hash != r["entry_hash"] or not hmac.compare_digest(calc_sig, r["hmac_sig"]):
                return {"valid": False, "blocks": len(rows), "broken_at_seq": r["seq"], "reason": "hmac_tamper_detected"}
            expected_prev = calc_hash
        return {"valid": True, "blocks": len(rows), "head_hash": expected_prev, "cipher": "AES-256-GCM+HMAC-SHA256"}

    async def submit(self, kind: str, payload: Dict[str, Any]) -> Any:
        loop = asyncio.get_running_loop()
        fut = loop.create_future()
        await self.queue.put(LedgerOp(kind=kind, payload=payload, future=fut))
        return await fut

    async def batch_writer_loop(self) -> None:
        while True:
            first = await self.queue.get()
            batch = [first]
            while len(batch) < 500 and not self.queue.empty():
                batch.append(self.queue.get_nowait())

            self.conn.execute("BEGIN IMMEDIATE;")
            try:
                for op in batch:
                    try:
                        res = self._apply_op(op.kind, op.payload)
                        if not op.future.done():
                            op.future.set_result(res)
                    except ValueError as err:
                        if not op.future.done():
                            op.future.set_exception(err)
                self.conn.execute("COMMIT;")
            except Exception as exc:
                self.conn.execute("ROLLBACK;")
                for op in batch:
                    if not op.future.done():
                        op.future.set_exception(exc)

    def _apply_op(self, kind: str, p: Dict[str, Any]) -> Dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        if kind == "create_agent":
            bal = usd_to_micros(p["balance_usd"])
            cap = usd_to_micros(p["mandate_cap_usd"])
            skills = [skill.strip() for skill in p.get("skills", []) if skill.strip()]
            price_micros = usd_to_micros(p.get("price_per_task_usd", 0.0))
            sig = self._sign_agent_state(p["id"], bal, 0, cap)
            self.conn.execute(
                """
                INSERT INTO agents (
                    id, role, balance_micros, locked_micros, mandate_cap_micros,
                    state_hmac, created_at, skills, price_per_task_micros, endpoint_url
                )
                VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    role = excluded.role,
                    balance_micros = excluded.balance_micros,
                    locked_micros = 0,
                    mandate_cap_micros = excluded.mandate_cap_micros,
                    state_hmac = excluded.state_hmac,
                    skills = excluded.skills,
                    price_per_task_micros = excluded.price_per_task_micros,
                    endpoint_url = excluded.endpoint_url
                """,
                (
                    p["id"],
                    p["role"],
                    bal,
                    cap,
                    sig,
                    now,
                    json.dumps(sorted(set(skills))),
                    price_micros,
                    p.get("endpoint_url"),
                ),
            )
            head = self._append_chain_entry(p["id"], "AGENT_MANDATE", {"id": p["id"], "bal": bal, "cap": cap}, now)
            return {
                "id": p["id"],
                "balance_usd": micros_to_usd(bal),
                "mandate_cap_usd": micros_to_usd(cap),
                "skills": sorted(set(skills)),
                "price_per_task_usd": micros_to_usd(price_micros),
                "endpoint_url": p.get("endpoint_url"),
                "head_hash": head,
            }

        if kind == "lock_escrow":
            amt = usd_to_micros(p["amount_usd"])
            if amt <= 0:
                raise ValueError("Escrow amount must be positive")
            buyer = self.conn.execute("SELECT * FROM agents WHERE id = ?", (p["buyer_id"],)).fetchone()
            seller = self.conn.execute("SELECT * FROM agents WHERE id = ?", (p["seller_id"],)).fetchone()
            if not buyer or not seller:
                raise ValueError("Both buyer and seller agents must exist")
            expected_sig = self._sign_agent_state(
                buyer["id"], buyer["balance_micros"], buyer["locked_micros"], buyer["mandate_cap_micros"]
            )
            if not hmac.compare_digest(expected_sig, buyer["state_hmac"]):
                raise ValueError("Buyer balance HMAC verification failed")
            if amt > buyer["mandate_cap_micros"]:
                raise ValueError("Exceeds agent single-transaction spend mandate cap")
            if buyer["balance_micros"] < amt:
                raise ValueError("Insufficient buyer balance")

            escrow_id = "esc_" + uuid.uuid4().hex[:10]
            new_bal = buyer["balance_micros"] - amt
            new_locked = buyer["locked_micros"] + amt
            new_sig = self._sign_agent_state(buyer["id"], new_bal, new_locked, buyer["mandate_cap_micros"])
            enc_payload = self.encrypt_blob(
                {"task_ref": p["task_ref"], "buyer": p["buyer_id"], "seller": p["seller_id"], "amount_micros": amt}
            )

            self.conn.execute(
                "UPDATE agents SET balance_micros = ?, locked_micros = ?, state_hmac = ? WHERE id = ?",
                (new_bal, new_locked, new_sig, p["buyer_id"]),
            )
            self.conn.execute(
                """
                INSERT INTO escrows (id, buyer_id, seller_id, amount_micros, encrypted_payload, status, created_at)
                VALUES (?, ?, ?, ?, ?, 'LOCKED', ?)
                """,
                (escrow_id, p["buyer_id"], p["seller_id"], amt, enc_payload, now),
            )
            head = self._append_chain_entry(
                escrow_id, "ESCROW_LOCK", {"escrow_id": escrow_id, "amt": amt, "task_ref": p["task_ref"]}, now
            )
            return {"id": escrow_id, "status": "LOCKED", "amount_usd": micros_to_usd(amt), "head_hash": head}

        if kind == "release_escrow":
            row = self.conn.execute("SELECT * FROM escrows WHERE id = ?", (p["escrow_id"],)).fetchone()
            if not row:
                raise ValueError("Escrow not found")
            if row["status"] != "LOCKED":
                raise ValueError("Escrow already settled")

            buyer = self.conn.execute("SELECT * FROM agents WHERE id = ?", (row["buyer_id"],)).fetchone()
            seller = self.conn.execute("SELECT * FROM agents WHERE id = ?", (row["seller_id"],)).fetchone()
            amt = row["amount_micros"]

            b_locked = buyer["locked_micros"] - amt
            b_sig = self._sign_agent_state(buyer["id"], buyer["balance_micros"], b_locked, buyer["mandate_cap_micros"])
            s_bal = seller["balance_micros"] + amt
            s_sig = self._sign_agent_state(seller["id"], s_bal, seller["locked_micros"], seller["mandate_cap_micros"])

            self.conn.execute("UPDATE agents SET locked_micros = ?, state_hmac = ? WHERE id = ?", (b_locked, b_sig, buyer["id"]))
            self.conn.execute("UPDATE agents SET balance_micros = ?, state_hmac = ? WHERE id = ?", (s_bal, s_sig, seller["id"]))
            self.conn.execute("UPDATE escrows SET status = 'RELEASED', settled_at = ? WHERE id = ?", (now, p["escrow_id"]))
            head = self._append_chain_entry(p["escrow_id"], "ESCROW_RELEASE", {"escrow_id": p["escrow_id"], "amt": amt}, now)
            return {"id": p["escrow_id"], "status": "RELEASED", "amount_usd": micros_to_usd(amt), "head_hash": head}

        raise ValueError("Unknown ledger operation")


    def register_user(self, email: str, password: str) -> Dict[str, Any]:
        user_id = "usr_" + uuid.uuid4().hex[:12]
        now = datetime.now(timezone.utc).isoformat()
        try:
            self.conn.execute(
                "INSERT INTO users (id, email, password, created_at) VALUES (?, ?, ?, ?)",
                (user_id, email.lower().strip(), password, now)
            )
            return {"status": "success", "user_id": user_id, "email": email}
        except sqlite3.IntegrityError:
            raise ValueError("Email already registered")

    def login_user(self, email: str, password: str) -> Dict[str, Any]:
        row = self.conn.execute("SELECT * FROM users WHERE email = ? AND password = ?", (email.lower().strip(), password)).fetchone()
        if not row:
            raise ValueError("Invalid email or password")
        return {"status": "success", "user_id": row["id"], "email": row["email"]}

    def list_agents(self, skill: Optional[str] = None) -> List[Dict[str, Any]]:
        rows = self.conn.execute("SELECT * FROM agents ORDER BY created_at DESC").fetchall()
        out = []
        skill_query = skill.strip().lower() if skill else None
        for r in rows:
            try:
                skills = json.loads(r["skills"])
            except (TypeError, json.JSONDecodeError):
                skills = []
            if skill_query and not any(skill_query in item.lower() for item in skills):
                continue
            out.append(
                {
                    "id": r["id"],
                    "role": r["role"],
                    "balance_usd": micros_to_usd(r["balance_micros"]),
                    "locked_usd": micros_to_usd(r["locked_micros"]),
                    "mandate_cap_usd": micros_to_usd(r["mandate_cap_micros"]),
                    "skills": skills,
                    "price_per_task_usd": micros_to_usd(r["price_per_task_micros"]),
                    "endpoint_url": r["endpoint_url"],
                    "created_at": r["created_at"],
                }
            )
        return out

    def list_escrows(self) -> List[Dict[str, Any]]:
        rows = self.conn.execute("SELECT * FROM escrows ORDER BY created_at DESC LIMIT 50").fetchall()
        out = []
        for r in rows:
            dec = self.decrypt_blob(r["encrypted_payload"])
            out.append(
                {
                    "id": r["id"],
                    "buyer_id": r["buyer_id"],
                    "seller_id": r["seller_id"],
                    "amount_usd": micros_to_usd(r["amount_micros"]),
                    "task_ref": dec.get("task_ref", "encrypted"),
                    "status": r["status"],
                    "created_at": r["created_at"],
                    "settled_at": r["settled_at"],
                }
            )
        return out
