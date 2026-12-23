#!/usr/bin/env python3
"""Index public Flixer movie and TV title pages from its published sitemap.
Only public catalogue metadata and title-page URLs are collected; no media streams
or player endpoints are extracted.
"""
import concurrent.futures, json, re, time, urllib.request, xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import datetime, timezone
from html import unescape

BASE = "https://flixer.gd"
SITEMAP = BASE + "/assets/sitemaps/sitemap.xml"
OUT = "assets/flixer-vod-catalog.json"
UA = "CinematicCatalogIndexer/1.0 (+https://appmaker7.github.io/STREAMX/)"
MOVIE = re.compile(r"^https?://flixer\.gd/watch/movie/(\d+)/?$")
TV = re.compile(r"^https?://flixer\.gd/watch/tv/(\d+)/(\d+)/(\d+)/?$")
TAG = re.compile(r"<[^>]+>")
SPACE = re.compile(r"\s+")

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xml,*/*"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read().decode("utf-8", "replace")

def xml_locs(raw):
    root = ET.fromstring(raw)
    return [n.text.strip() for n in root.iter() if n.tag.rsplit("}",1)[-1] == "loc" and n.text]

def sitemap_urls():
    locs = xml_locs(fetch(SITEMAP))
    maps = [u for u in locs if u.lower().endswith(".xml")]
    urls = {u for u in locs if MOVIE.match(u) or TV.match(u)}\n    print("Root sitemap locs:", len(locs), "child XML maps:", len(maps), "sample:", locs[:8], flush=True)
    def read_map(url):
        try: return xml_locs(fetch(url))
        except Exception as exc:
            print("Skipped child sitemap:", url, exc, flush=True)
            return []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for children in pool.map(read_map, maps):
            urls.update(u for u in children if MOVIE.match(u) or TV.match(u))
    return sorted(urls)

def meta(raw, key):
    patterns = [
      rf'<meta[^>]+(?:property|name)=["\']{re.escape(key)}["\'][^>]+content=["\']([^"\']*)',
      rf'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']{re.escape(key)}["\']'
    ]
    for p in patterns:
        m = re.search(p, raw, re.I)
        if m: return unescape(m.group(1)).strip()
    return ""

def title_from_page(raw):
    # Prefer structured TVSeries metadata on episode pages.
    for block in re.findall(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', raw, re.I|re.S):
        try:
            data = json.loads(unescape(block))
            stack = [data]
            while stack:
                node = stack.pop()
                if isinstance(node, dict):
                    for k in ("partOfSeries", "series", "show"):
                        part = node.get(k)
                        if isinstance(part, dict) and part.get("name"):
                            return str(part["name"]).strip()
                    if node.get("@type") in ("TVSeries", "TVShow") and node.get("name"):
                        return str(node["name"]).strip()
                    stack.extend(node.values())
                elif isinstance(node, list): stack.extend(node)
        except Exception: pass
    raw_title = meta(raw, "og:title")
    if not raw_title:
        m = re.search(r"<title[^>]*>(.*?)</title>", raw, re.I|re.S)
        raw_title = TAG.sub(" ", m.group(1)) if m else ""
    raw_title = SPACE.sub(" ", unescape(raw_title)).strip()
    raw_title = re.sub(r"^(?:Watch|Stream)\s+", "", raw_title, flags=re.I)
    raw_title = re.sub(r"\s*(?:Free Online|Online|Watch).*?(?:\|\s*FLIXER)?$", "", raw_title, flags=re.I).strip()
    return raw_title

def details(url, kind, ident, episodes=None):
    try: raw = fetch(url)
    except Exception as exc:
        print("Page skipped:", url, exc, flush=True); return None
    title = title_from_page(raw)
    if not title: return None
    desc = meta(raw, "og:description") or meta(raw, "description")
    poster = meta(raw, "og:image") or meta(raw, "twitter:image")
    year = ""
    m = re.search(r"(?:datePublished|releaseDate|dateCreated)[^0-9]{0,20}(\d{4})", raw, re.I)
    if m: year = m.group(1)
    genres = []
    for g in re.findall(r'"genre"\s*:\s*(\[[^\]]*\]|"[^"]+")', raw, re.I):
        try:
            val = json.loads(g); genres.extend(val if isinstance(val,list) else [val])
        except Exception: pass
    item = {
      "id": "flixer-" + kind.lower() + "-" + str(ident),
      "title": title, "type": kind, "year": int(year) if year.isdigit() else None,
      "genres": list(dict.fromkeys(str(x) for x in genres if x))[:6],
      "rating": "", "description": desc, "poster": poster,
      "popularity": 0, "flixerCatalogEntry": True, "official": url,
      "flixerUrl": url
    }
    if kind == "Series":
        grouped = defaultdict(list)
        for season, episode, episode_url in (episodes or []):
            grouped[season].append({"number": episode, "url": episode_url})
        seasons = []
        links = []
        for sn, eps in sorted(grouped.items()):
            eps.sort(key=lambda x:x["number"])
            links.append([e["url"] for e in eps])
            seasons.append({"name": "Season " + str(sn) + " · " + str(len(eps)) + " Episodes",
                            "flixerSeasonNumber": sn,
                            "episodes": ["Episode " + str(e["number"]) for e in eps]})
        item["seasons"] = seasons
        item["flixerEpisodeLinks"] = links
        item["flixerEpisodeRecords"] = [{"number": sn, "episodes": eps} for sn, eps in sorted(grouped.items())]
        if links and links[0]: item["flixerUrl"] = links[0][0]
    return item

def main():
    urls = sitemap_urls()
    movies = {}
    shows = defaultdict(list)
    for url in urls:
        mm, tm = MOVIE.match(url), TV.match(url)
        if mm: movies[mm.group(1)] = url
        elif tm:
            sid, season, episode = map(int, tm.groups())
            shows[sid].append((season, episode, url))
    print("Sitemap pages:", len(urls), "movies:", len(movies), "series:", len(shows), flush=True)
    tasks = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        movie_futures = {pool.submit(details, url, "Movie", mid): mid for mid,url in movies.items()}
        for future, mid in movie_futures.items():
            item = future.result()
            if item: tasks.append(item)
        show_futures = {pool.submit(details, eps[0][2], "Series", sid, eps): sid for sid,eps in shows.items() if eps}
        for future, sid in show_futures.items():
            item = future.result()
            if item: tasks.append(item)
    tasks.sort(key=lambda x:(x["type"], x["title"].casefold()))
    payload = {"source": BASE, "generatedAt": datetime.now(timezone.utc).isoformat(),
               "movieCount": sum(x["type"]=="Movie" for x in tasks),
               "seriesCount": sum(x["type"]=="Series" for x in tasks), "items": tasks}
    import os
    os.makedirs("assets", exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f: json.dump(payload, f, ensure_ascii=False, separators=(",",":"))
    print("Wrote", OUT, "items:", len(tasks), flush=True)
    if not tasks: raise SystemExit("No title pages found in Flixer sitemap; refusing to publish an empty catalogue.")

if __name__ == "__main__": main()
