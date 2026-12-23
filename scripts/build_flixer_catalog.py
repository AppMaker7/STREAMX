#!/usr/bin/env python3
"""Build a title-matched Flixer anime episode index from its published sitemaps.

This indexes public episode-page URLs only. It does not extract media streams,
bypass access controls, or infer an episode URL that is not in a sitemap.
"""
import concurrent.futures
import difflib
import json
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import datetime, timezone
from html import unescape
from pathlib import Path

BASE = "https://flixer.gd"
SITEMAP = BASE + "/assets/sitemaps/sitemap.xml"
OUT = Path("assets/flixer-anime-episodes.json")
UA = "AnimeshonCatalogIndexer/1.0 (+https://appmaker7.github.io/STREAMX/)"
TV_PATH = re.compile(r"^https?://flixer\.gd/watch/tv/(\d+)/(\d+)/(\d+)/?$")
TAG = re.compile(r"<[^>]+>")
SPACE = re.compile(r"\s+")


def fetch(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xml,*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()


def norm(value):
    return re.sub(r"[^a-z0-9]", "", (value or "").lower())


def xml_locs(raw):
    root = ET.fromstring(raw)
    return [node.text.strip() for node in root.iter() if node.tag.rsplit("}", 1)[-1] == "loc" and node.text]


def get_sitemap_urls():
    root_locs = xml_locs(fetch(SITEMAP))
    child_maps = [u for u in root_locs if "sitemap" in u.lower() and u.lower().endswith(".xml")]
    direct_urls = [u for u in root_locs if TV_PATH.match(u)]
    all_urls = set(direct_urls)
    print(f"Sitemap index: {len(child_maps)} child maps", flush=True)
    def read_child(url):
        try:
            return xml_locs(fetch(url))
        except Exception as exc:
            print(f"Skipped sitemap {url}: {exc}", flush=True)
            return []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for locs in pool.map(read_child, child_maps):
            all_urls.update(u for u in locs if TV_PATH.match(u))
    return sorted(all_urls, key=lambda u: tuple(map(int, TV_PATH.match(u).groups())))


def ani_titles():
    titles = {}
    query = """query ($page:Int) { Page(page:$page, perPage:50) { media(type:ANIME, isAdult:false, sort:POPULARITY_DESC) { id title { english romaji native } synonyms description(asHtml:false) startDate { year } genres episodes format averageScore popularity coverImage { extraLarge large } bannerImage } } }"""
    for page in range(1, 11):
        body = json.dumps({"query": query, "variables": {"page": page}}).encode()
        req = urllib.request.Request("https://graphql.anilist.co", data=body, headers={"User-Agent": UA, "Content-Type": "application/json", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=25) as response:
                payload = json.loads(response.read().decode("utf-8"))
            for media in payload.get("data", {}).get("Page", {}).get("media", []):
                t = media.get("title") or {}
                names = [t.get("english"), t.get("romaji"), t.get("native"), *(media.get("synonyms") or [])]
                for name in names:
                    key = norm(name)
                    if key:
                        titles[key] = {"id": media.get("id"), "title": t.get("english") or t.get("romaji") or name,
                            "year": (media.get("startDate") or {}).get("year"), "genres": media.get("genres") or [],
                            "description": TAG.sub(" ", media.get("description") or "").strip(),
                            "episodes": media.get("episodes"), "score": media.get("averageScore"),
                            "popularity": media.get("popularity"), "poster": ((media.get("coverImage") or {}).get("extraLarge") or (media.get("coverImage") or {}).get("large") or ""),
                            "banner": media.get("bannerImage") or ""}
        except Exception as exc:
            print(f"AniList page {page} unavailable: {exc}", flush=True)
        time.sleep(0.25)
    return titles


def walk_json(value):
    if isinstance(value, dict):
        yield value
        for v in value.values():
            yield from walk_json(v)
    elif isinstance(value, list):
        for v in value:
            yield from walk_json(v)


def page_series_title(url):
    try:
        raw = fetch(url).decode("utf-8", "replace")
    except Exception as exc:
        return "", str(exc)
    candidates = []
    for match in re.finditer(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', raw, re.I | re.S):
        try:
            data = json.loads(unescape(match.group(1)))
            for node in walk_json(data):
                for key in ("partOfSeries", "partOfSeason", "series", "show"):
                    part = node.get(key)
                    if isinstance(part, dict):
                        if isinstance(part.get("name"), str):
                            candidates.append(part["name"])
                        nested = part.get("partOfSeries")
                        if isinstance(nested, dict) and nested.get("name"):
                            candidates.append(nested["name"])
                if node.get("@type") in ("TVSeries", "TVShow") and node.get("name"):
                    candidates.append(node["name"])
        except Exception:
            pass
    # Breadcrumb text is a fallback; avoid treating the episode page title as a series.
    for pattern in (r'<meta[^>]+property=["\']og:title["\'][^>]+content=["\']([^"\']+)',
                    r'<title[^>]*>(.*?)</title>'):
        m = re.search(pattern, raw, re.I | re.S)
        if m:
            text = SPACE.sub(" ", unescape(TAG.sub(" ", m.group(1)))).strip()
            text = re.sub(r"^Watch\s+|\s+Free Online\s*\|\s*FLIXER.*$", "", text, flags=re.I).strip()
            if text:
                candidates.append(text)
    # Prefer explicit series-typed JSON-LD; a plain episode title is retained only as a last resort.
    for candidate in candidates:
        cleaned = SPACE.sub(" ", candidate).strip()
        if len(cleaned) > 1 and not re.match(r"^(episode|season)\s*\d+", cleaned, re.I):
            return cleaned, ""
    return "", "No series title found in page metadata"


def match_title(title, titles):
    key = norm(title)
    if not key:
        return None
    if key in titles:
        return titles[key]
    # A strict similarity threshold prevents unrelated shows being silently linked.
    best_key = max(titles, key=lambda candidate: difflib.SequenceMatcher(None, key, candidate).ratio(), default="")
    score = difflib.SequenceMatcher(None, key, best_key).ratio() if best_key else 0
    if score >= 0.91 or (min(len(key), len(best_key)) >= 7 and (key in best_key or best_key in key)):
        return titles[best_key]
    return None


def main():
    urls = get_sitemap_urls()
    grouped = defaultdict(lambda: defaultdict(dict))
    for url in urls:
        match = TV_PATH.match(url)
        sid, season, episode = map(int, match.groups())
        grouped[sid][season][episode] = url
    print(f"Found {len(urls)} episode URLs across {len(grouped)} series IDs", flush=True)
    titles = ani_titles()
    first_urls = {sid: next(iter(next(iter(seasons.values())).values())) for sid, seasons in grouped.items() if seasons}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        page_meta = dict(zip(first_urls.keys(), pool.map(page_series_title, first_urls.values())))
    output = []
    manual_titles = {127532: "Solo Leveling"}
    for sid, seasons in grouped.items():
        page_title, _ = page_meta.get(sid, ("", ""))
        if sid in manual_titles:
            page_title = manual_titles[sid]
        metadata = match_title(page_title, titles)
        if not metadata:
            continue
        season_rows = []
        for season_number, episodes in sorted(seasons.items()):
            season_rows.append({
                "number": season_number,
                "episodes": [{"number": number, "url": url} for number, url in sorted(episodes.items())]
            })
        output.append({
            "flixerSeriesId": sid, "sourceTitle": page_title,
            "anilistId": metadata["id"], "title": metadata["title"],
            "year": metadata["year"], "genres": metadata["genres"],
            "description": metadata["description"], "episodeCount": metadata["episodes"],
            "score": metadata["score"], "popularity": metadata["popularity"],
            "poster": metadata["poster"], "banner": metadata["banner"],
            "seasons": season_rows
        })
    output.sort(key=lambda row: row.get("popularity") or 0, reverse=True)
    payload = {"source": BASE, "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sitemapEpisodeUrlCount": len(urls), "matchedAnimeCount": len(output), "series": output}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {OUT}: {len(output)} matched anime series", flush=True)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Catalog build failed: {exc}", file=sys.stderr)
        raise
