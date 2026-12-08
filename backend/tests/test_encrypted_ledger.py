import os
import pytest
import asyncio
from backend.ledger import HighSpeedLedger, usd_to_micros, micros_to_usd


@pytest.fixture
def temp_ledger(tmp_path):
    db_file = tmp_path / "test_ghostwire.db"
    os.environ["GHOSTWIRE_LEDGER_KEY"] = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    ledger = HighSpeedLedger(db_path=str(db_file))
    yield ledger
    try:
        ledger.close()
    except Exception:
        pass


def run_async(coro):
    return asyncio.run(coro)


def test_encryption_roundtrip(temp_ledger):
    data = {"task_ref": "task_123", "amount": 500, "meta": "secret"}
    ciphertext = temp_ledger.encrypt_blob(data)
    decrypted = temp_ledger.decrypt_blob(ciphertext)
    assert decrypted == data


def test_agent_skill_discovery(temp_ledger):
    async def scenario():
        await temp_ledger.submit(
            "create_agent",
            {
                "id": "research_agent",
                "role": "seller",
                "balance_usd": 10.0,
                "mandate_cap_usd": 20.0,
                "skills": ["market-research", "data-analysis"],
                "price_per_task_usd": 4.25,
                "endpoint_url": "https://agents.example/research",
            },
        )
        await temp_ledger.submit(
            "create_agent",
            {
                "id": "code_agent",
                "role": "seller",
                "balance_usd": 10.0,
                "mandate_cap_usd": 20.0,
                "skills": ["python", "code-review"],
                "price_per_task_usd": 8.0,
                "endpoint_url": "https://agents.example/code",
            },
        )

        research = temp_ledger.list_agents(skill="research")
        assert [agent["id"] for agent in research] == ["research_agent"]
        assert research[0]["skills"] == ["data-analysis", "market-research"]
        assert research[0]["price_per_task_usd"] == 4.25
        assert research[0]["endpoint_url"] == "https://agents.example/research"

    async def main():
        writer_task = asyncio.create_task(temp_ledger.batch_writer_loop())
        try:
            await asyncio.wait_for(scenario(), timeout=5.0)
        finally:
            writer_task.cancel()

    run_async(main())


def test_escrow_lock_and_release(temp_ledger):
    async def scenario():
        # Create buyer and seller agents
        await temp_ledger.submit("create_agent", {"id": "buyer_1", "role": "buyer", "balance_usd": 100.0, "mandate_cap_usd": 50.0})
        await temp_ledger.submit("create_agent", {"id": "seller_1", "role": "seller", "balance_usd": 10.0, "mandate_cap_usd": 100.0})

        agents = temp_ledger.list_agents()
        assert len(agents) == 2

        # Lock escrow
        lock_res = await temp_ledger.submit(
            "lock_escrow",
            {"buyer_id": "buyer_1", "seller_id": "seller_1", "amount_usd": 25.0, "task_ref": "task_research_1"}
        )
        assert lock_res["status"] == "LOCKED"
        assert lock_res["amount_usd"] == 25.0

        escrows = temp_ledger.list_escrows()
        assert len(escrows) == 1
        assert escrows[0]["status"] == "LOCKED"
        assert escrows[0]["task_ref"] == "task_research_1"

        # Release escrow
        release_res = await temp_ledger.submit("release_escrow", {"escrow_id": lock_res["id"]})
        assert release_res["status"] == "RELEASED"

        updated_escrows = temp_ledger.list_escrows()
        assert updated_escrows[0]["status"] == "RELEASED"

    async def main():
        writer_task = asyncio.create_task(temp_ledger.batch_writer_loop())
        try:
            await asyncio.wait_for(scenario(), timeout=5.0)
        finally:
            writer_task.cancel()

    run_async(main())


def test_chain_integrity_and_tamper_detection(temp_ledger):
    async def scenario():
        await temp_ledger.submit("create_agent", {"id": "agent_a", "role": "client", "balance_usd": 200.0, "mandate_cap_usd": 100.0})
        await temp_ledger.submit("create_agent", {"id": "agent_b", "role": "worker", "balance_usd": 0.0, "mandate_cap_usd": 100.0})
        await temp_ledger.submit(
            "lock_escrow",
            {"buyer_id": "agent_a", "seller_id": "agent_b", "amount_usd": 50.0, "task_ref": "task_tamper"}
        )

        integrity = temp_ledger.verify_chain_integrity()
        assert integrity["valid"] is True
        assert integrity["blocks"] == 3

        # Tamper with ledger_chain database table directly
        temp_ledger.conn.execute("UPDATE ledger_chain SET ciphertext = 'TAMPERED_CIPHERTEXT' WHERE seq = 1;")

        tampered_integrity = temp_ledger.verify_chain_integrity()
        assert tampered_integrity["valid"] is False
        assert tampered_integrity["reason"] in ("hmac_tamper_detected", "prev_hash_mismatch")

    async def main():
        writer_task = asyncio.create_task(temp_ledger.batch_writer_loop())
        try:
            await asyncio.wait_for(scenario(), timeout=5.0)
        finally:
            writer_task.cancel()

    run_async(main())
