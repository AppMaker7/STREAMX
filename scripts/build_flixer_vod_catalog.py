#!/usr/bin/env python3
"""Build CINEMATIC's verified Flixer movie/TV title catalogue using TMDB metadata.
Only title-page URLs are linked. No video files, stream URLs, or player endpoints are extracted.
"""
import json, os, re, time, urllib.parse, urllib.request
from datetime import datetime, timezone

MOVIES = [
"Avengers: Doomsday","Dune: Part Three","Ray Gunn","Spider-Man: Brand New Day","I Play Rocky","The Cat in the Hat","The Odyssey","Proxies","Frisco King","Paper Tiger","Club Kid","Jumanji: Open World","Signal","Ramayana: Rise of a Legend","Wildwood","Harry Potter and the Chamber of Secrets",
"Interstellar","Inception","The Avengers","The Dark Knight","Avatar","Deadpool","Avengers: Infinity War","Fight Club","The Shawshank Redemption","Pulp Fiction","Forrest Gump","Guardians of the Galaxy","Harry Potter and the Philosopher's Stone","Avengers: Endgame","The Matrix","Iron Man","Django Unchained","The Lord of the Rings: The Fellowship of the Ring","Joker","Titanic"
]
SHOWS = [
"Dexter: Resurrection","Tulsa King","Game of Thrones","Stranger Things","Money Heist","Breaking Bad","The Walking Dead","Lucifer","Riverdale","The Boys","WandaVision","Loki","The Good Doctor","Rick and Morty","Peaky Blinders","The Mandalorian","The Simpsons","Euphoria","Grey's Anatomy","Wednesday","The Umbrella Academy","The Vampire Diaries",
"Law & Order: Special Victims Unit","Law & Order","NCIS","The Mentalist","Only Murders in the Building","Criminal Minds","CSI: Crime Scene Investigation","The Rookie","Bones","Dexter","Midsomer Murders","Blue Bloods","Hawaii Five-0","The Blacklist","CSI: Miami","NCIS: Los Angeles","S.W.A.T.",
"Supernatural","The Amazing World of Gumball","Doctor Who","FROM","Smallville","Phineas and Ferb","Westworld","The Flash","The Lord of the Rings: The Rings of Power","Star Trek: The Next Generation","American Horror Story"
]
KEY=os.environ.get("TMDB_API_KEY","")
if not KEY: raise SystemExit("TMDB_API_KEY is missing from repository Actions secrets.")
BASE="https://api.themoviedb.org/3"
UA="CINEMATIC/1.0 (public catalogue metadata sync)"
def get_json(url):
    req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=25) as r: return json.loads(r.read().decode())
def tmdb(path, params=None):
    q={"api_key":KEY,"language":"en-US"}
    if params:q.update(params)
    return get_json(BASE+path+"?"+urllib.parse.urlencode(q))
def norm(s): return re.sub(r"[^a-z0-9]","",str(s or "").lower())
def verify_flixer(url):
    req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"text/html,*/*"})
    try:
        with urllib.request.urlopen(req,timeout=18) as r:
            html=r.read(120000).decode("utf-8","replace")
            return r.status==200 and ("FLIXER" in html.upper() or "flixer" in r.url.lower())
    except Exception as e:
        print("Flixer title page unavailable:",url,str(e),flush=True); return False
def image(path,size):
    return ("https://image.tmdb.org/t/p/"+size+path) if path else ""
def build(title,kind):
    media="movie" if kind=="Movie" else "tv"
    try:
        search=tmdb("/search/"+media,{"query":title,"include_adult":"false","page":1})
        candidates=search.get("results",[])
        exact=[x for x in candidates if norm(x.get("title") or x.get("name"))==norm(title)]
        if not exact:
            print("No exact TMDB match; skipped:",kind,title,flush=True); return None
        chosen=exact[0]; ident=chosen["id"]
        detail=tmdb("/"+media+"/"+str(ident),{"append_to_response":"external_ids"})
        seasons=[]
        if kind=="Movie":
            url="https://flixer.gd/watch/movie/"+str(ident)
        else:
            for season in detail.get("seasons",[]):
                if int(season.get("season_number",0))>0 and int(season.get("episode_count",0))>0:
                    seasons.append({"name":season.get("name") or ("Season "+str(season["season_number"]))+" · "+str(season["episode_count"])+" Episodes",
                                    "flixerSeasonNumber":season["season_number"],
                                    "episodes":["Episode "+str(i) for i in range(1,int(season["episode_count"])+1)]})
            first=next((x for x in seasons if x.get("flixerSeasonNumber")),None)
            if not first: return None
            url="https://flixer.gd/watch/tv/"+str(ident)+"/"+str(first["flixerSeasonNumber"])+"/1"
        provider_verified=verify_flixer(url)
        release=detail.get("release_date") or detail.get("first_air_date") or ""
        item = {
          "id":"flixer-"+kind.lower()+"-"+str(ident),
          "title":detail.get("title") or detail.get("name") or title,
          "type":kind,"year":int(release[:4]) if release[:4].isdigit() else None,
          "genres":[x.get("name") for x in detail.get("genres",[]) if x.get("name")],
          "rating":("TMDB "+str(round(float(detail.get("vote_average") or 0),1))+"/10") if detail.get("vote_average") else "",
          "description":detail.get("overview") or "",
          "poster":image(detail.get("poster_path"),"w500"),
          "banner":image(detail.get("backdrop_path"),"w1280"),
          "popularity":float(detail.get("popularity") or 0),
          "flixerCatalogEntry":bool(provider_verified),
          "catalogOnly":not provider_verified,
          "seasons":seasons
        }
        if provider_verified:
            item["flixerUrl"]=url
            item["sourceCategoryUrl"]="https://flixer.gd/movies" if kind=="Movie" else "https://flixer.gd/shows"
        return item
    except Exception as e:
        print("Lookup failed:",kind,title,str(e),flush=True); return None

def main():
    items=[]
    for kind,rows in (("Movie",MOVIES),("Series",SHOWS)):
        for n,title in enumerate(rows,1):
            item=build(title,kind)
            if item: items.append(item)
            print(kind,n,"/",len(rows),title,"=>", "included" if item else "not verified",flush=True)
            time.sleep(0.12)
    items.sort(key=lambda x:(x["type"],-x["popularity"],x["title"].casefold()))
    payload={"source":"Curated movie and TV metadata from TMDB; verified provider links only","generatedAt":datetime.now(timezone.utc).isoformat(),
             "movieCount":sum(x["type"]=="Movie" for x in items),
             "seriesCount":sum(x["type"]=="Series" for x in items),"items":items}
    os.makedirs("assets",exist_ok=True)
    with open("assets/flixer-vod-catalog.json","w",encoding="utf-8") as f: json.dump(payload,f,ensure_ascii=False,separators=(",",":"))
    print("Catalogue built:",payload["movieCount"],"movies,",payload["seriesCount"],"TV shows",flush=True)
    if not items: raise SystemExit("No Flixer title pages were verified; keeping the existing catalog file.")
if __name__=="__main__": main()
