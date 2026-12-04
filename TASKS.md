# Ghostwire Autonomous Build Queue (Encrypted A2A Swarm Rail)
- [x] Create contracts/openapi.yaml defining endpoints for agent mandates, escrow lock/release, and research feed
- [x] Create backend/ledger.py using SQLite WAL mode, AES-256-GCM encryption, and HMAC-SHA256 hash chaining
- [x] Create backend/scraper.py to fetch recent arXiv cs.CR and cs.MA abstracts into SQLite
- [x] Create backend/main.py FastAPI server exposing mandate, escrow, research, and /ledger/verify endpoints
- [ ] Add backend/tests/test_encrypted_ledger.py testing AES-256-GCM escrow lock/release and HMAC tamper detection
- [ ] Upgrade backend/ledger.py and backend/main.py to support A2A skill discovery (skills, price_per_task_usd, endpoint_url on agents, GET /agents?skill=..., and GET /.well-known/agent-card.json)
- [ ] Add scoped HMAC-SHA256 agent API keys on registration and verify X-Agent-Key headers on POST /escrow/lock
- [ ] Add escrow TTL expiry and POST /escrow/{escrow_id}/refund in backend/ledger.py and backend/main.py
- [ ] Create sdk/ghostwire_swarm.py with an x402 HTTP 402 payment-required wrapper and multi-agent swarm orchestrator
