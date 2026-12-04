# Ghostwire Autonomous Build Queue (Encrypted A2A Rail)
- [x] Create contracts/openapi.yaml defining endpoints for agent mandates, escrow lock/release, and research feed
- [x] Create backend/ledger.py using SQLite WAL mode, AES-256-GCM encryption, and HMAC-SHA256 hash chaining
- [x] Create backend/scraper.py to fetch recent arXiv cs.CR and cs.MA abstracts into SQLite
- [x] Create backend/main.py FastAPI server exposing mandate, escrow, research, and /ledger/verify endpoints
- [ ] Add backend/tests/test_encrypted_ledger.py testing AES-256-GCM escrow lock/release and HMAC tamper detection
- [ ] Upgrade backend/scraper.py to also fetch recent IACR ePrint abstracts into SQLite
