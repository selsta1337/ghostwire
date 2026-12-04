import sqlite3
import xml.etree.ElementTree as ET
from typing import Any, Dict, List
import httpx

ARXIV_QUERY_URL = (
    "https://export.arxiv.org/api/query"
    "?search_query=cat:cs.CR+OR+cat:cs.MA"
    "&sortBy=submittedDate&sortOrder=descending&max_results=8"
)
ATOM_NS = {"atom": "http://www.w3.org/2005/Atom"}


async def scrape_arxiv_papers(conn: sqlite3.Connection) -> List[Dict[str, Any]]:
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        resp = await client.get(ARXIV_QUERY_URL)
        resp.raise_for_status()

    root = ET.fromstring(resp.text)
    inserted: List[Dict[str, Any]] = []

    for entry in root.findall("atom:entry", ATOM_NS):
        raw_id = (entry.findtext("atom:id", default="", namespaces=ATOM_NS) or "").strip()
        paper_id = raw_id.split("/")[-1] or raw_id
        title = " ".join((entry.findtext("atom:title", default="", namespaces=ATOM_NS) or "").split())
        summary = " ".join((entry.findtext("atom:summary", default="", namespaces=ATOM_NS) or "").split())
        published = (entry.findtext("atom:published", default="", namespaces=ATOM_NS) or "").strip()
        cat_el = entry.find("atom:category", ATOM_NS)
        category = cat_el.attrib.get("term", "cs.CR") if cat_el is not None else "cs.CR"

        if not paper_id or not title:
            continue

        conn.execute(
            """
            INSERT OR IGNORE INTO research_papers (id, title, summary, category, published, url)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (paper_id, title, summary, category, published, raw_id),
        )
        inserted.append(
            {
                "id": paper_id,
                "title": title,
                "summary": summary,
                "category": category,
                "published": published,
                "url": raw_id,
            }
        )

    return inserted


def list_papers(conn: sqlite3.Connection) -> List[Dict[str, Any]]:
    rows = conn.execute("SELECT * FROM research_papers ORDER BY published DESC LIMIT 20").fetchall()
    return [dict(r) for r in rows]
