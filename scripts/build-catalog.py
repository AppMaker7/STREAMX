#!/usr/bin/env python3
"""Build a public metadata-only CINEMATIC catalog using a private TMDB key."""
import json
import os
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone

API_KEY = os.environ.get("TMDB_API_KEY", "").strip()
if not API_KEY:
    raise SystemExit("Missing repository secret: TMDB_API_KEY")

BASE = "https://api.themoviedb.org/3"
IS_BEARER = API_KEY.startswith("eyJ")
HEADERS = {"Accept": "application/json", "User-Agent": "CINEMATIC-Catalog/1.0"}
if IS_BEARER:
    HEADERS["Authorization"] = "Bearer " + API_KEY

def get_json(path, params=None):
    params = dict(params or {})
    if not IS_BEARER:
        params["api_key"] = API_KEY
    url = BASE + path + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers=HEADERS)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        except Exception as exc:
            if attempt == 3:
                raise RuntimeError(f"TMDB request failed for {path}: {exc}") from exc
            time.sleep(2 ** attempt)

def genre_map(kind):
    data = get_json(f"/genre/{kind}/list", {"language": "en-US"})
    return {item["id"]: item["name"] for item in data.get("genres", [])}

movie_genres = genre_map("movie")
tv_genres = genre_map("tv")

def collect(kind, endpoints, genres, pages=5):
    found = {}
    for endpoint, params in endpoints:
        for page in range(1, pages + 1):
            payload = get_json(endpoint, {**params, "language": "en-US", "page": page})
            for item in payload.get("results", []):
                identifier = item.get("id")
                if not identifier:
                    continue
                found[identifier] = item
            time.sleep(0.18)
    output = []
    for item in found.values():
        title = item.get("title") or item.get("name") or ""
        date = item.get("release_date") or item.get("first_air_date") or ""
        genre_ids = item.get("genre_ids") or []
        genre = next((genres[g] for g in genre_ids if g in genres), "Other")
        output.append({
            "id": item.get("id"),
            "title": title,
            "year": date[:4],
            "genre": genre,
            "overview": item.get("overview") or "",
            "poster": item.get("poster_path") or "",
            "backdrop": item.get("backdrop_path") or "",
            "rating": item.get("vote_average") or 0,
            "popularity": item.get("popularity") or 0,
            "genres": [genres[g] for g in genre_ids if g in genres],
        })
    output.sort(key=lambda item: item["popularity"], reverse=True)
    return output

movies = collect("movie", [
    ("/movie/popular", {}),
    ("/movie/top_rated", {}),
    ("/movie/upcoming", {}),
    ("/movie/now_playing", {}),
    ("/trending/movie/week", {}),
], movie_genres, pages=10)

series = collect("tv", [
    ("/tv/popular", {}),
    ("/tv/top_rated", {}),
    ("/tv/on_the_air", {}),
    ("/tv/airing_today", {}),
    ("/trending/tv/week", {}),
], tv_genres, pages=10)

anime = collect("tv", [
    ("/discover/tv", {"with_genres": 16, "with_original_language": "ja", "sort_by": "popularity.desc"}),
], tv_genres, pages=20)

# Add actual season numbers and episode counts for every catalogued show.
tv_by_id = {item["id"]: item for item in series + anime}
for index, (show_id, item) in enumerate(tv_by_id.items(), start=1):
    details = get_json("/tv/" + str(show_id), {"language": "en-US"})
    item["seasons"] = [
        {
            "season_number": season.get("season_number"),
            "episode_count": season.get("episode_count") or 0,
            "name": season.get("name") or ("Season " + str(season.get("season_number"))),
        }
        for season in details.get("seasons", [])
        if int(season.get("season_number") or 0) > 0
    ]
    if index % 25 == 0:
        print("Added season metadata for " + str(index) + "/" + str(len(tv_by_id)) + " shows.")
    # TMDB stores Jujutsu Kaisen's full run as one absolute-order season.
    # CINEMATIC presents the aired seasons separately for the episode selector.
    if show_id == 95479:
        item["seasons"] = [
            {"season_number": 1, "episode_count": 24, "name": "Season 1"},
            {"season_number": 2, "episode_count": 23, "name": "Season 2"},
            {"season_number": 3, "episode_count": 12, "name": "Season 3"},
        ]
    time.sleep(0.12)

catalog = {
    "source": "TMDB",
    "generated_at": datetime.now(timezone.utc).isoformat(),
    "movies": movies,
    "series": series,
    "anime": anime,
}
with open("catalog.json", "w", encoding="utf-8") as handle:
    json.dump(catalog, handle, ensure_ascii=False, separators=(",", ":"))
print(f"Built catalog: {len(movies)} movies, {len(series)} TV shows, {len(anime)} anime.")
