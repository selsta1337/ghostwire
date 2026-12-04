# Ghostwire Build Queue (8GB Lightweight MVP)
- [ ] Create contracts/openapi.yaml defining endpoints for agent mandates, escrow lock/release, and research feed
- [ ] Create backend/db.py using SQLite for double-entry agent balances and conditional escrow holds
- [ ] Create backend/scraper.py to fetch recent arXiv cs.CR and cs.MA abstracts into SQLite
- [ ] Create backend/main.py FastAPI server exposing mandate, escrow, and scraped research endpoints