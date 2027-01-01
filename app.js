(() => {
  function init() {
    const homeSections = [...document.querySelectorAll(".main-content > .poster-mosaic-hero, .main-content > .catalog-section, .main-content > .footer")];
    const library = document.getElementById("library-view");
    const pageTitle = document.getElementById("library-title");
    const pageDescription = document.getElementById("library-description");
    const grid = document.getElementById("library-grid");
    const filters = document.getElementById("library-filters");
    const searchInput = document.getElementById("library-search");
    if (!library || !pageTitle || !pageDescription || !grid || !filters || !searchInput) {
      console.error("Cinematic: library markup is missing.");
      return;
    }

    const catalogs = {"movies":{"title":"Movies","description":"Explore popular films across every genre.","filters":["All","Action","Adventure","Drama","Sci-Fi","Animation"],"items":[
["Dune: Part Two","2024","Sci-Fi","Epic science fiction","linear-gradient(145deg,#d2a36b,#42352d 58%,#11151e)","Dune: Part Two"],
["Spider-Man: Across the Spider-Verse","2023","Animation","Animated superhero adventure","linear-gradient(145deg,#e65b4c,#402c66 60%,#11121d)","Spider-Man: Across the Spider-Verse"],
["Oppenheimer","2023","Drama","Historical drama","linear-gradient(145deg,#d68a45,#482a24 58%,#11121a)","Oppenheimer (film)"],
["Interstellar","2014","Sci-Fi","Science fiction epic","linear-gradient(145deg,#8d9eae,#29394c 58%,#090d16)","Interstellar (film)"],
["The Batman","2022","Action","Superhero crime thriller","linear-gradient(145deg,#a23c35,#25202a 58%,#08090d)","The Batman (film)"],
["Godzilla Minus One","2023","Action","Monster action drama","linear-gradient(145deg,#8794a0,#34414b 58%,#090b10)","Godzilla Minus One"],
["Top Gun: Maverick","2022","Action","Action drama","linear-gradient(145deg,#9a8870,#34404b 58%,#0a0d12)","Top Gun: Maverick"],
["The Super Mario Bros. Movie","2023","Adventure","Animated adventure","linear-gradient(145deg,#68b7d5,#4c6c49 58%,#10141a)","The Super Mario Bros. Movie"],
["John Wick: Chapter 4","2023","Action","Action thriller","linear-gradient(145deg,#8b5c74,#292b45 58%,#08090d)","John Wick: Chapter 4"],
["Inside Out 2","2024","Animation","Animated family film","linear-gradient(145deg,#e9a5a0,#6d72ad 58%,#17172a)","Inside Out 2"],
["The Lord of the Rings: The Fellowship of the Ring","2001","Adventure","Fantasy adventure","linear-gradient(145deg,#9b9662,#3c4938 58%,#10130e)","The Lord of the Rings: The Fellowship of the Ring (film)"],
["Everything Everywhere All at Once","2022","Sci-Fi","Sci-fi adventure","linear-gradient(145deg,#b77db9,#4c456f 58%,#11111b)","Everything Everywhere All at Once"],
["Avatar: The Way of Water","2022","Adventure","Science fiction adventure","linear-gradient(145deg,#4b9bb2,#203b58 58%,#08121c)","Avatar: The Way of Water"],
["Barbie","2023","Adventure","Fantasy comedy","linear-gradient(145deg,#ed9dbb,#8a4e76 58%,#1b1020)","Barbie (film)"],
["The Dark Knight","2008","Action","Superhero crime drama","linear-gradient(145deg,#77716c,#282a30 58%,#090a0e)","The Dark Knight (film)"],
["Inception","2010","Sci-Fi","Science fiction thriller","linear-gradient(145deg,#9a9c9c,#39434a 58%,#0a0d12)","Inception"],
["The Matrix","1999","Sci-Fi","Science fiction action","linear-gradient(145deg,#6d9b70,#263b32 58%,#080d0b)","The Matrix"],
["Jurassic Park","1993","Adventure","Dinosaur adventure","linear-gradient(145deg,#b6a16a,#43513b 58%,#10140e)","Jurassic Park"],
["Pulp Fiction","1994","Drama","Crime drama","linear-gradient(145deg,#c39a6a,#633d31 58%,#130d0c)","Pulp Fiction"],
["The Shawshank Redemption","1994","Drama","Drama","linear-gradient(145deg,#a6a18a,#4b4a42 58%,#10110f)","The Shawshank Redemption"],
["The Grand Budapest Hotel","2014","Adventure","Comedy drama","linear-gradient(145deg,#d58b9e,#71536b 58%,#1a1420)","The Grand Budapest Hotel"],
["Whiplash","2014","Drama","Music drama","linear-gradient(145deg,#b67a4f,#4c3029 58%,#100d0c)","Whiplash (2014 film)"],
["Parasite","2019","Drama","Thriller drama","linear-gradient(145deg,#9aa28c,#465448 58%,#0d120f)","Parasite (2019 film)"],
["The Prestige","2006","Drama","Mystery thriller","linear-gradient(145deg,#8d7b65,#3e3540 58%,#0d0c12)","The Prestige (film)"],
["Gladiator","2000","Action","Historical action","linear-gradient(145deg,#b18b62,#4b3930 58%,#100e0d)","Gladiator (2000 film)"],
["The Hunger Games","2012","Adventure","Dystopian adventure","linear-gradient(145deg,#b8794e,#44302b 58%,#0d0c0c)","The Hunger Games (film)"],
["Harry Potter and the Sorcerer's Stone","2001","Adventure","Fantasy adventure","linear-gradient(145deg,#9c8b69,#3b3d43 58%,#0b0c12)","Harry Potter and the Philosopher's Stone (film)"],
["How to Train Your Dragon","2010","Animation","Animated fantasy adventure","linear-gradient(145deg,#7e9b9d,#354c58 58%,#0b1117)","How to Train Your Dragon (film)"],
["Coco","2017","Animation","Animated fantasy","linear-gradient(145deg,#d58c4c,#684044 58%,#15101a)","Coco (2017 film)"],
["The Incredibles","2004","Animation","Animated superhero film","linear-gradient(145deg,#c85e46,#54302e 58%,#100d10)","The Incredibles"]
]},"series":{"title":"TV Shows","description":"Your next series starts here.","filters":["All","Drama","Sci-Fi","Fantasy","Crime","Animation"],"items":[["Stranger Things","2016–","Sci-Fi","Mystery and science fiction","linear-gradient(145deg,#a34b36,#34233a 58%,#09090e)"],["Breaking Bad","2008–2013","Crime","Crime drama","linear-gradient(145deg,#b9a16c,#4a5137 58%,#11130f)"],["The Last of Us","2023–","Drama","Post-apocalyptic drama","linear-gradient(145deg,#81906b,#374438 58%,#10140f)"],["Arcane","2021–","Animation","Animated fantasy drama","linear-gradient(145deg,#bd7c9c,#42446b 58%,#11121c)"],["Wednesday","2022–","Fantasy","Supernatural mystery","linear-gradient(145deg,#8b83a3,#343344 58%,#0d0d13)"],["Fallout","2024–","Sci-Fi","Post-apocalyptic adventure","linear-gradient(145deg,#c49b5e,#666044 58%,#17170f)"],["One Piece","2023–","Adventure","Live-action adventure","linear-gradient(145deg,#6e9ca7,#3e5a68 58%,#10161b)"],["The Boys","2019–","Drama","Superhero satire","linear-gradient(145deg,#bd5749,#3d2b37 58%,#100d12)"],["House of the Dragon","2022–","Fantasy","Fantasy drama","linear-gradient(145deg,#b66e4b,#49323a 58%,#0e0d12)"],["Severance","2022–","Sci-Fi","Mystery thriller","linear-gradient(145deg,#9eb4b1,#44565c 58%,#101518)"],["Squid Game","2021–","Drama","Survival thriller","linear-gradient(145deg,#cf777e,#594052 58%,#141018)"],["Loki","2021–2023","Sci-Fi","Superhero fantasy","linear-gradient(145deg,#9ca56c,#465444 58%,#10150f)"]]},"anime":{"title":"Anime","description":"Explore series and films from the world of anime.","filters":["All","Action","Adventure","Fantasy","Drama","Sci-Fi"],"items":[["Solo Leveling","2024–","Action","Fantasy action","linear-gradient(145deg,#647da6,#252e4d 58%,#090b13)"],["Jujutsu Kaisen","2020–","Action","Supernatural action","linear-gradient(145deg,#9b7db5,#3b3156 58%,#100d18)"],["Demon Slayer","2019–","Action","Fantasy adventure","linear-gradient(145deg,#b85f4c,#3b5262 58%,#0e1118)"],["One Piece","1999–","Adventure","Pirate adventure","linear-gradient(145deg,#5d9bb1,#34566c 58%,#0c1119)"],["Naruto Shippuden","2007–2017","Adventure","Ninja adventure","linear-gradient(145deg,#d78c4c,#67402d 58%,#15100e)"],["Attack on Titan","2013–2023","Drama","Dark fantasy drama","linear-gradient(145deg,#a58b70,#4a4944 58%,#101112)"],["Frieren: Beyond Journey's End","2023–","Fantasy","Fantasy adventure","linear-gradient(145deg,#a6b9b0,#536e75 58%,#11171a)"],["Chainsaw Man","2022–","Action","Dark action","linear-gradient(145deg,#c45e4e,#4b2e32 58%,#100d10)"],["My Hero Academia","2016–","Action","Superhero adventure","linear-gradient(145deg,#83a36e,#3d5948 58%,#0d130f)"],["Bleach: Thousand-Year Blood War","2022–","Action","Supernatural action","linear-gradient(145deg,#9b8cb6,#48405f 58%,#100e17)"],["Spy x Family","2022–","Comedy","Spy comedy","linear-gradient(145deg,#c8a17c,#5a514b 58%,#141311)"],["Death Note","2006–2007","Drama","Psychological thriller","linear-gradient(145deg,#9a9aa4,#393945 58%,#0c0c12)"]]}};

    const marvelMovies = [["Iron Man","2008",1],["The Incredible Hulk","2008",1],["Iron Man 2","2010",1],["Thor","2011",1],["Captain America: The First Avenger","2011",1],["The Avengers","2012",1],["Iron Man 3","2013",2],["Thor: The Dark World","2013",2],["Captain America: The Winter Soldier","2014",2],["Guardians of the Galaxy","2014",2],["Avengers: Age of Ultron","2015",2],["Ant-Man","2015",2],["Captain America: Civil War","2016",3],["Doctor Strange","2016",3],["Guardians of the Galaxy Vol. 2","2017",3],["Thor: Ragnarok","2017",3],["Black Panther","2018",3],["Avengers: Infinity War","2018",3],["Ant-Man and the Wasp","2018",3],["Captain Marvel","2019",3],["Avengers: Endgame","2019",3],["Black Widow","2021",4],["Shang-Chi and the Legend of the Ten Rings","2021",4],["Eternals","2021",4],["Doctor Strange in the Multiverse of Madness","2022",4],["Thor: Love and Thunder","2022",4],["Black Panther: Wakanda Forever","2022",4],["Ant-Man and the Wasp: Quantumania","2023",5],["Guardians of the Galaxy Vol. 3","2023",5],["The Marvels","2023",5],["Deadpool & Wolverine","2024",5],["Captain America: Brave New World","2025",5],["Thunderbolts*","2025",5],["The Fantastic Four: First Steps","2025",6],["Avengers: Doomsday","2026",6],["Avengers: Secret Wars","2027",6]];
    const posterPages = {"Iron Man":"Iron Man (2008 film)","The Incredible Hulk":"The Incredible Hulk (film)","Iron Man 2":"Iron Man 2","Thor":"Thor (film)","Captain America: The First Avenger":"Captain America: The First Avenger","The Avengers":"The Avengers (2012 film)","Iron Man 3":"Iron Man 3","Thor: The Dark World":"Thor: The Dark World","Captain America: The Winter Soldier":"Captain America: The Winter Soldier","Guardians of the Galaxy":"Guardians of the Galaxy (film)","Avengers: Age of Ultron":"Avengers: Age of Ultron","Ant-Man":"Ant-Man (film)","Captain America: Civil War":"Captain America: Civil War","Doctor Strange":"Doctor Strange (2016 film)","Guardians of the Galaxy Vol. 2":"Guardians of the Galaxy Vol. 2","Thor: Ragnarok":"Thor: Ragnarok","Black Panther":"Black Panther (film)","Avengers: Infinity War":"Avengers: Infinity War","Ant-Man and the Wasp":"Ant-Man and the Wasp","Captain Marvel":"Captain Marvel (film)","Avengers: Endgame":"Avengers: Endgame","Black Widow":"Black Widow (2021 film)","Shang-Chi and the Legend of the Ten Rings":"Shang-Chi and the Legend of the Ten Rings (film)","Eternals":"Eternals (film)","Doctor Strange in the Multiverse of Madness":"Doctor Strange in the Multiverse of Madness","Thor: Love and Thunder":"Thor: Love and Thunder","Black Panther: Wakanda Forever":"Black Panther: Wakanda Forever","Ant-Man and the Wasp: Quantumania":"Ant-Man and the Wasp: Quantumania","Guardians of the Galaxy Vol. 3":"Guardians of the Galaxy Vol. 3","The Marvels":"The Marvels (film)","Deadpool & Wolverine":"Deadpool & Wolverine","Captain America: Brave New World":"Captain America: Brave New World","Thunderbolts*":"Thunderbolts* (film)","The Fantastic Four: First Steps":"The Fantastic Four: First Steps","Avengers: Doomsday":"Avengers: Doomsday","Avengers: Secret Wars":"Avengers: Secret Wars"};
    let marvelPostersPromise;
    function loadMarvelPosters() {
      if (marvelPostersPromise) return marvelPostersPromise;
      marvelPostersPromise = (async () => {
        const entries = Object.entries(posterPages);
        const map = {};
        const summaryUrl = title =>
          "https://en.wikipedia.org/api/rest_v1/page/summary/" +
          encodeURIComponent(title.replaceAll(" ", "_"));
        let cursor = 0;
        const workers = Array.from({length: 6}, async () => {
          while (cursor < entries.length) {
            const [movieTitle, wikiTitle] = entries[cursor++];
            try {
              const response = await fetch(summaryUrl(wikiTitle), {
                headers: {"Accept": "application/json"}
              });
              if (!response.ok) continue;
              const page = await response.json();
              const image = page.originalimage?.source || page.thumbnail?.source;
              if (image) map[movieTitle.toLowerCase()] = image;
            } catch (error) {
              console.warn("Cinematic: poster unavailable for " + movieTitle, error);
            }
          }
        });
        await Promise.all(workers);
        return map;
      })().catch(error => {
        console.warn("Cinematic: poster artwork could not be loaded.", error);
        return {};
      });
      return marvelPostersPromise;
    }
    function renderMarvelCollection() {
      const section = document.createElement("section");
      section.className = "marvel-collection";
      const heading = document.createElement("div");
      heading.className = "marvel-heading";
      heading.innerHTML = '<div><p class="section-kicker">THE MARVEL Cinematic UNIVERSE</p><h2>Marvel Collection</h2><p>Every MCU movie in theatrical release order — from the beginning to Doomsday.</p></div><span class="marvel-count">36 FILMS</span>';
      const track = document.createElement("div");
      track.className = "marvel-track";
      marvelMovies.forEach((movie, index) => {
        const [title, year] = movie;
        const card = document.createElement("article");
        card.className = "marvel-card";
        card.tabIndex = 0;
        card.setAttribute("role","button");
        card.setAttribute("aria-label","Play " + title);
        card.title = "Play " + title;
        const movieId = {"Iron Man":1726,"The Incredible Hulk":1724,"Iron Man 2":10138,"Thor":10195,"Captain America: The First Avenger":1771,"The Avengers":24428,"Iron Man 3":68721,"Thor: The Dark World":76338,"Captain America: The Winter Soldier":100402,"Guardians of the Galaxy":118340,"Avengers: Age of Ultron":99861,"Ant-Man":102899,"Captain America: Civil War":271110,"Doctor Strange":284052,"Guardians of the Galaxy Vol. 2":283995,"Thor: Ragnarok":284053,"Black Panther":284054,"Avengers: Infinity War":299536,"Ant-Man and the Wasp":363088,"Captain Marvel":299537,"Avengers: Endgame":299534,"Black Widow":497698,"Shang-Chi and the Legend of the Ten Rings":566525,"Eternals":524434,"Doctor Strange in the Multiverse of Madness":453395,"Thor: Love and Thunder":616037,"Black Panther: Wakanda Forever":505642,"Ant-Man and the Wasp: Quantumania":640146,"Guardians of the Galaxy Vol. 3":447365,"The Marvels":609681,"Deadpool & Wolverine":533535,"Captain America: Brave New World":822119,"Thunderbolts*":986056,"The Fantastic Four: First Steps":617126,"Avengers: Doomsday":1003596,"Avengers: Secret Wars":1003598}[title];
        const openMovie = () => {
          if (!movieId) return;
          const params = new URLSearchParams({type:"movie",id:String(movieId),title,year});
          window.location.href = "./player.html?build=63&" + params.toString();
        };
        card.addEventListener("click",openMovie);
        card.addEventListener("keydown",event => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openMovie(); }
        });
        const poster = document.createElement("div");
        poster.className = "marvel-poster";
        poster.style.background = "linear-gradient(145deg,#4a3b30,#171923 65%,#090a0e)";
        const img = document.createElement("img");
        img.alt = title + " official poster";
        img.loading = "lazy";
        img.decoding = "async";
        img.className = "marvel-poster-image";
        const fallback = document.createElement("div");
        fallback.className = "marvel-poster-fallback";
        fallback.textContent = title;
        img.addEventListener("error", () => { img.remove(); poster.appendChild(fallback); }, {once:true});
        poster.appendChild(img);
        const meta = document.createElement("div");
        meta.className = "marvel-card-meta";
        const number = document.createElement("span");
        number.className = "marvel-number";
        number.textContent = String(index + 1).padStart(2,"0");
        const name = document.createElement("h3");
        name.textContent = title;
        const date = document.createElement("p");
        date.textContent = year;
        meta.append(number,name,date);
        card.append(poster,meta);
        track.appendChild(card);
      });
      section.append(heading,track);
      grid.appendChild(section);
      loadMarvelPosters().then(posters => {
        section.querySelectorAll(".marvel-card").forEach((card,index) => {
          const title = marvelMovies[index][0];
          const image = card.querySelector("img");
          const src = posters[title.toLowerCase()];
          if (src && image && image.isConnected) image.src = src;
          else if (image && image.isConnected) {
            image.remove();
            const fallback = document.createElement("div");
            fallback.className = "marvel-poster-fallback";
            fallback.textContent = title;
            card.querySelector(".marvel-poster").appendChild(fallback);
          }
        });
      });
    }

    let moviePostersPromise;
    function loadMoviePosters() {
      if (moviePostersPromise) return moviePostersPromise;
      moviePostersPromise = (async () => {
        const entries = catalogs.movies.items.filter(item => item[5]).slice(0, 24).map(item => [item[0], item[5]]);
        const map = {};
        let cursor = 0;
        const workers = Array.from({length: 6}, async () => {
          while (cursor < entries.length) {
            const [movieTitle, wikiTitle] = entries[cursor++];
            try {
              const url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(wikiTitle.replaceAll(" ", "_"));
              const response = await fetch(url, {headers: {"Accept":"application/json"}});
              if (!response.ok) continue;
              const page = await response.json();
              const image = page.originalimage?.source || page.thumbnail?.source;
              if (image) map[movieTitle.toLowerCase()] = image;
            } catch (error) {
              console.warn("Cinematic: movie poster unavailable for " + movieTitle, error);
            }
          }
        });
        await Promise.all(workers);
        return map;
      })().catch(error => {
        console.warn("Cinematic: movie artwork could not be loaded.", error);
        return {};
      });
      return moviePostersPromise;
    }

    function renderFeaturedHero(data) {
      const mosaic = document.getElementById("poster-mosaic");
      if (!mosaic) return;
      mosaic.replaceChildren();
      const groups = [data.movies || [], data.series || [], data.anime || []];
      const picks = groups.flatMap(group => group.filter(item => item && item.poster).slice(0, 12));
      const fragment = document.createDocumentFragment();
      picks.slice(0, 36).forEach(item => {
        const tile = document.createElement("div");
        tile.className = "mosaic-poster";
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = "https://image.tmdb.org/t/p/w342" + item.poster;
        tile.appendChild(image);
        fragment.appendChild(tile);
      });
      mosaic.replaceChildren(fragment);
    }

    const CONTINUE_KEY = "relics-continue-watching";
    function readContinueWatching() {
      try {
        const entries = JSON.parse(localStorage.getItem(CONTINUE_KEY) || "[]");
        return (Array.isArray(entries) ? entries : []).filter(entry => entry && entry.id && entry.type)
          .sort((a,b) => (Number(b.updatedAt)||0) - (Number(a.updatedAt)||0)).slice(0,30);
      } catch { return []; }
    }
    function upsertContinueWatching(entry) {
      const key = entry.type + "-" + entry.id;
      const next = [entry, ...readContinueWatching().filter(item => item.type + "-" + item.id !== key)]
        .sort((a,b) => (Number(b.updatedAt)||0) - (Number(a.updatedAt)||0)).slice(0,30);
      try { localStorage.setItem(CONTINUE_KEY, JSON.stringify(next)); } catch(error) { console.warn("Cinematic: could not update Continue Watching.",error); }
      refreshContinueWatchingViews();
    }
    function removeContinueWatching(key) {
      const next = readContinueWatching().filter(entry => entry.type + "-" + entry.id !== key);
      try { localStorage.setItem(CONTINUE_KEY, JSON.stringify(next)); } catch(error) { console.warn("Cinematic: could not update Continue Watching.",error); }
      refreshContinueWatchingViews();
    }
    function refreshContinueWatchingViews() {
      renderContinueWatching();
      if (activeView === "history") renderHistoryCards();
    }

    function makeContinueWatchingCard(entry, compact) {
      const card = document.createElement("article");
      card.className = compact ? "library-card continue-history-card" : "poster home-poster continue-home-card";
      if (!compact) { card.tabIndex=0; card.setAttribute("role","link"); }
      if (entry.poster) {
        if (compact) {
          const poster=document.createElement("div"); poster.className="library-poster";
          const img=document.createElement("img"); img.className="catalog-poster-image";
          img.src="https://image.tmdb.org/t/p/w500"+entry.poster; img.alt=(entry.title||"Title")+" poster"; poster.append(img); card.append(poster);
        } else card.style.backgroundImage="linear-gradient(90deg,rgba(8,9,13,.94),rgba(8,9,13,.22)),url(https://image.tmdb.org/t/p/w500"+entry.poster+")";
      } else if (!compact) card.style.backgroundImage="linear-gradient(145deg,#353b43,#111319)";
      const name=document.createElement("strong"); if(!compact) name.className="poster-title"; name.textContent=entry.title||"Untitled";
      const meta=document.createElement(compact?"div":"small"); if(compact) meta.className="library-card-meta";
      const baseMeta=entry.type==="movie"?(compact?"Movie · Resume from start":"MOVIE"):(entry.type==="anime"?"ANIME":"TV SHOW")+" · S"+(entry.season||1)+" E"+(entry.episode||1);
      meta.textContent=baseMeta+(Number.isFinite(Number(entry.simklProgress))?" · SIMKL "+Math.round(Number(entry.simklProgress))+"% · RESUME "+Math.max(0,Math.floor(Number(entry.simklResumeSeconds)||0))+"s":"");
      const resume=document.createElement("button"); resume.type="button"; resume.className=compact?"detail-play":"resume-label"; resume.textContent=Number.isFinite(Number(entry.simklProgress))?"▶  OPEN EPISODE":"▶  RESUME"; if(compact) resume.style.marginTop="10px";
      const remove=document.createElement("button"); remove.type="button"; remove.className="continue-remove"; remove.textContent="×"; remove.setAttribute("aria-label","Remove "+(entry.title||"title")+" from Continue Watching");
      const go=()=>{const params=new URLSearchParams({type:entry.type,id:String(entry.id)});if(entry.type!=="movie"){params.set("season",String(entry.season||1));params.set("episode",String(entry.episode||1));}let localSeconds=0;try{const key=entry.type==="movie"?"movie:"+entry.id:"tv:"+entry.id+":s"+(entry.season||1)+":e"+(entry.episode||1);const saved=JSON.parse(localStorage.getItem("cinematic-playback-progress-v1")||"{}");localSeconds=Number(saved?.[key]?.currentTime)||0;}catch{}const resumeSeconds=Math.floor(localSeconds||Number(entry.savedSeconds)||Number(entry.simklResumeSeconds)||0);if(resumeSeconds>0)params.set("t",String(resumeSeconds));window.location.href="./player.html?build=63&"+params.toString();};
      resume.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();go();});
      remove.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();removeContinueWatching(entry.type+"-"+entry.id);});
      card.append(name,meta,resume,remove);
      if(!compact){card.setAttribute("aria-label","Resume "+entry.title);card.addEventListener("click",go);card.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();go();}});}
      return card;
    }
    function renderContinueWatching() {
      const section=document.getElementById("continue-watching-section"),track=document.getElementById("continue-track");
      if(!section||!track)return; const entries=readContinueWatching(); track.replaceChildren(); section.hidden=entries.length===0;
      entries.forEach(entry=>track.appendChild(makeContinueWatchingCard(entry,false)));
    }
    function renderHistoryCards() {
      if(activeView!=="history")return; grid.replaceChildren(); const entries=readContinueWatching();
      if(entries.length) entries.forEach(entry=>grid.appendChild(makeContinueWatchingCard(entry,true)));
      else grid.innerHTML='<div class="empty-state"><span class="empty-mark">R</span><h2>Nothing here yet</h2><p>Start watching a movie or show and it will appear here.</p></div>';
    }
    async function syncSimklPlayback() {
      const statusResponse=await fetch("/api/auth/simkl/status",{credentials:"same-origin",cache:"no-store"});
      if(!statusResponse.ok)return;
      const status=await statusResponse.json();
      if(!status.connected)return;
      try{
        // Re-read paused playback on every sync. A prior fingerprint could have
        // been saved even when a catalog match failed, blocking future imports.
        const response=await fetch("/api/simkl/playback",{
          credentials:"same-origin",cache:"no-store"
        });
        if(!response.ok)return;
        const result=await response.json();
        const catalogResponse=await fetch("./catalog.json?v=build58",{cache:"no-store"});
        const catalog=catalogResponse.ok?await catalogResponse.json():{};
        const imported=[];
        (Array.isArray(result.playbacks)?result.playbacks:[]).forEach(playback=>{
          const media=playback.type==="movie"?playback.movie:(playback.anime||playback.show);
          if(!media?.title)return;
          const type=playback.type==="movie"?"movie":playback.anime?"anime":"tv";
          const category=type==="movie"?"movies":type==="anime"?"anime":"series";
          const rows=catalog[category]||[];
          const tmdbId=media.ids?.tmdb||media.ids?.tmdb_id||media.ids?.themoviedb;
          const normalizedTitle=String(media.title).trim().toLowerCase().replace(/[^a-z0-9]+/g," ");
          const catalogItem=rows.find(item=>tmdbId&&String(item.id)===String(tmdbId))
            ||rows.find(item=>String(item.title||item.name||"").trim().toLowerCase().replace(/[^a-z0-9]+/g," ")===normalizedTitle
              &&(!media.year||!item.year||String(item.year)===String(media.year)));
          if(!catalogItem)return;
          const matchedTmdbId=tmdbId||catalogItem.id;
          const updatedAt=Date.parse(playback.paused_at)||Date.now();
          imported.push({
            id:String(matchedTmdbId),type,title:catalogItem.title||media.title,year:catalogItem.year||media.year||"",
            poster:catalogItem.poster||"",backdrop:catalogItem.backdrop||"",
            season:type==="movie"?1:Number(playback.episode?.season)||1,
            episode:type==="movie"?1:Number(playback.episode?.number)||1,
            updatedAt,simklProgress:Number(playback.progress)||0,
            simklRuntime:Number(media.runtime||playback.runtime)||0,
            simklResumeSeconds:Number(playback.resume_seconds)>0?Math.floor(Number(playback.resume_seconds)):(Number(media.runtime||playback.runtime)>0?Math.round((Number(playback.progress)||0)/100*Number(media.runtime||playback.runtime)*60):0),
            simklId:media.ids?.simkl||media.ids?.simkl_id||null,source:"simkl"
          });
        });
        // Enrich an existing local card (such as Iron Man) with SIMKL data
        // rather than leaving it as an unlabelled duplicate.
        const byKey=new Map();
        readContinueWatching().forEach(entry=>byKey.set(entry.type+"-"+entry.id,entry));
        imported.forEach(entry=>{
          const key=entry.type+"-"+entry.id;
          const prior=byKey.get(key)||{};
          byKey.set(key,{
            ...prior,...entry,
            poster:entry.poster||prior.poster||"",
            backdrop:entry.backdrop||prior.backdrop||"",
            title:entry.title||prior.title||"Untitled"
          });
        });
        const merged=[...byKey.values()]
          .sort((a,b)=>(Number(b.updatedAt)||0)-(Number(a.updatedAt)||0)).slice(0,30);
        try{
          localStorage.setItem(CONTINUE_KEY,JSON.stringify(merged));
        }catch(error){console.warn("Cinematic: could not save SIMKL playback sync.",error);}
        refreshContinueWatchingViews();
      }catch(error){console.warn("Cinematic: SIMKL playback sync unavailable.",error);}
    }

    function renderHomeTracks(data) {
      renderContinueWatching(data);
      const definitions = [
        ["movie-track", data.movies || [], "movie", "FILM"],
        ["series-track", data.series || [], "tv", "SERIES"],
        ["anime-track", data.anime || [], "anime", "ANIME"]
      ];
      definitions.forEach(([trackId, items, playerType, label]) => {
        const track = document.getElementById(trackId);
        if (!track) return;
        track.replaceChildren();
        items.slice(0, 12).forEach(item => {
          const title = item.title || item.name || "Untitled";
          const card = document.createElement("article");
          card.className = "poster home-poster";
          card.tabIndex = 0;
          card.setAttribute("role", "link");
          card.setAttribute("aria-label", "Watch " + title);
          card.title = "Watch " + title;
          if (item.poster) {
            const artwork = document.createElement("img");
            artwork.className = "home-poster-art";
            artwork.alt = "";
            artwork.loading = "lazy";
            artwork.decoding = "async";
            artwork.src = "https://image.tmdb.org/t/p/w342" + item.poster;
            card.appendChild(artwork);
          } else {
            card.style.backgroundImage = "linear-gradient(145deg,#4a4b55,#171923 65%,#090a0e)";
          }
          const name = document.createElement("strong");
          name.className = "poster-title";
          name.textContent = title;
          const meta = document.createElement("small");
          meta.textContent = [item.year || "", label].filter(Boolean).join("  ·  ");
          card.append(name, meta);
          const watch = () => {
            const params = new URLSearchParams({type: playerType, id: String(item.id || "")});
            window.location.href = "./player.html?build=63&" + params.toString();
          };
          card.addEventListener("click", watch);
          card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); watch(); }
          });
          track.appendChild(card);
        });
      });
    }

    async function loadTmdbCatalog() {
      try {
        const response = await fetch("./catalog.json?v=build58", {cache:"force-cache"});
        if (!response.ok) throw new Error("Catalog not generated yet");
        const data = await response.json();
        renderFeaturedHero(data);
        renderHomeTracks(data);
        const toItems = items => (items || []).map(item => [
          item.title || item.name || "Untitled",
          item.year || "",
          item.genre || "Other",
          item.overview || "Discover more about this title.",
          "linear-gradient(145deg,#4a4b55,#171923 65%,#090a0e)",
          "",
          item.poster || "",
          item.id || null,
          item.seasons || [],
          item.backdrop || ""
        ]);
        if (Array.isArray(data.movies) && data.movies.length) {
          catalogs.movies.items = toItems(data.movies);
          catalogs.movies.filters = ["All", ...new Set(data.movies.map(item => item.genre).filter(Boolean).sort())];
        }
        if (Array.isArray(data.series) && data.series.length) {
          catalogs.series.items = toItems(data.series);
          catalogs.series.filters = ["All", ...new Set(data.series.map(item => item.genre).filter(Boolean).sort())];
        }
        if (Array.isArray(data.anime) && data.anime.length) {
          catalogs.anime.items = toItems(data.anime);
          catalogs.anime.filters = ["All", ...new Set(data.anime.map(item => item.genre).filter(Boolean).sort())];
        }
        if (catalogs[activeView]) {
          renderFilters();
          renderCards();
        }
        console.info("Cinematic: catalog loaded", {
          movies: catalogs.movies.items.length,
          series: catalogs.series.items.length,
          anime: catalogs.anime.items.length,
          generatedAt: data.generated_at || null
        });
      } catch (error) {
        console.warn("Cinematic: using built-in catalog until the TMDB catalog is generated.", error);
      }
    }

    let activeView = "home";
    let activeFilter = "All";
    let activeQuery = "";
    function renderFilters() {
      filters.replaceChildren();
      catalogs[activeView].filters.forEach(name => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-chip" + (name === activeFilter ? " selected" : "");
        button.textContent = name;
        button.addEventListener("click", () => { activeFilter = name; renderFilters(); renderCards(); });
        filters.appendChild(button);
      });
    }
    function openTitleDetails(item, type) {
      const [title, year, genre, overview, art, wikiTitle, posterPath, tmdbId, seasons, backdropPath] = item;
      document.querySelector(".title-detail-overlay")?.remove();
      const overlay = document.createElement("div");
      overlay.className = "title-detail-overlay";
      const panel = document.createElement("section");
      panel.className = "title-detail-panel";
      const backdrop = backdropPath || posterPath;
      if (backdrop) panel.style.backgroundImage = "linear-gradient(90deg,#08090df5 0%,#08090dbd 43%,#08090d30 100%),linear-gradient(0deg,#08090df2 0%,transparent 70%),url(https://image.tmdb.org/t/p/original" + backdrop + ")";
      else panel.style.backgroundImage = "linear-gradient(90deg,#08090df2,#08090d55),"+art;
      const close = document.createElement("button");
      close.className = "detail-close";
      close.type = "button";
      close.textContent = "×";
      close.setAttribute("aria-label","Close details");
      close.addEventListener("click", () => overlay.remove());
      const content = document.createElement("div");
      content.className = "title-detail-content";
      const kicker = document.createElement("p");
      kicker.className = "detail-kicker";
      kicker.textContent = type === "movies" ? "Cinematic  /  FILM" : type === "anime" ? "Cinematic  /  ANIME" : "Cinematic  /  SERIES";
      const heading = document.createElement("h2");
      heading.textContent = title;
      const meta = document.createElement("p");
      meta.className = "detail-meta";
      meta.textContent = [year,genre].filter(Boolean).join("   •   ");
      const description = document.createElement("p");
      description.className = "detail-overview";
      description.textContent = overview || "No overview is available for this title yet.";
      const actions = document.createElement("div");
      actions.className = "detail-actions";
      const play = document.createElement("button");
      play.className = "detail-play";
      play.type = "button";
      play.textContent = type === "movies" ? "▶  PLAY MOVIE" : "▶  PLAY";
      play.addEventListener("click", () => {
        const params = new URLSearchParams({type:type === "movies" ? "movie" : type === "anime" ? "anime" : "tv",id:String(tmdbId || "")});
        window.location.href = "./player.html?build=63&" + params.toString();
      });
      const save = document.createElement("button");
      save.className = "detail-list";
      save.type = "button";
      const saved = () => {
        try { return JSON.parse(localStorage.getItem("cinematic-my-list") || "[]"); }
        catch { return []; }
      };
      const updateSaveLabel = () => {
        const isSaved = saved().some(entry => entry.title === title && entry.type === type);
        save.textContent = isSaved ? "✓  IN MY LIST" : "+  MY LIST";
        save.classList.toggle("is-saved",isSaved);
      };
      updateSaveLabel();
      save.addEventListener("click", () => {
        const list = saved();
        const index = list.findIndex(entry => entry.title === title && entry.type === type);
        if (index >= 0) list.splice(index,1);
        else list.push({title,year,genre,overview,art,posterPath,backdropPath,type,tmdbId,seasons});
        localStorage.setItem("cinematic-my-list",JSON.stringify(list));
        updateSaveLabel();
      });
      actions.append(play,save);
      content.append(kicker,heading,meta,description,actions);
      if ((type === "series" || type === "anime") && Array.isArray(seasons) && seasons.length) {
        const seasonInfo = document.createElement("p");
        seasonInfo.className = "detail-season-info";
        const total = seasons.reduce((sum,s)=>sum+(Number(s.episode_count)||0),0);
        seasonInfo.textContent = seasons.length + (seasons.length===1?" season":" seasons") + "  ·  " + total + " episodes listed";
        content.append(seasonInfo);
      }
      panel.append(content,close);
      overlay.appendChild(panel);
      overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
      const closeOnEscape = event => {
        if (event.key === "Escape") {
          overlay.remove();
          document.removeEventListener("keydown",closeOnEscape);
        }
      };
      document.addEventListener("keydown",closeOnEscape);
      document.body.appendChild(overlay);
    }

    function renderCards() {
      grid.replaceChildren();
      if (activeView === "movies") renderMarvelCollection();
      const results = catalogs[activeView].items.filter(item =>
        (activeFilter === "All" || item[2] === activeFilter) &&
        (item[0] + " " + item[2] + " " + item[3]).toLowerCase().includes(activeQuery)
      );
      if (!results.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = "<h2>No matches found</h2><p>Try another title or category.</p>";
        grid.appendChild(empty);
        return;
      }
      results.forEach(item => {
        const [title, year, genre, detail, art, wikiTitle, tmdbPoster] = item;
        const card = document.createElement("article");
        card.className = "library-card";
        const poster = document.createElement("div");
        poster.className = "library-poster";
        poster.style.background = art;
        if (tmdbPoster || activeView === "movies") {
          if (activeView === "movies" && !tmdbPoster) poster.dataset.movieTitle = title.toLowerCase();
          const image = document.createElement("img");
          image.className = "catalog-poster-image";
          image.alt = title + " poster";
          image.loading = "lazy";
          image.decoding = "async";
          image.addEventListener("load", () => poster.classList.add("has-art"), {once:true});
          image.addEventListener("error", () => image.remove(), {once:true});
          if (tmdbPoster) image.src = "https://image.tmdb.org/t/p/w500" + tmdbPoster;
          poster.appendChild(image);
        }
        const stamp = document.createElement("span");
        stamp.className = "poster-stamp";
        stamp.textContent = activeView === "anime" ? "ANIME" : activeView === "movies" ? "FILM" : "SERIES";
        const posterName = document.createElement("strong");
        posterName.textContent = title;
        poster.append(stamp, posterName);
        const meta = document.createElement("div");
        meta.className = "library-card-meta";
        const name = document.createElement("h3");
        name.textContent = title;
        const info = document.createElement("p");
        info.textContent = year + " • " + genre;
        meta.append(name, info);
        card.append(poster, meta);
        card.tabIndex = 0;
        card.setAttribute("role","button");
        card.setAttribute("aria-label","View details for " + title);
        card.addEventListener("click", () => openTitleDetails(item, activeView));
        card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openTitleDetails(item, activeView); } });
        grid.appendChild(card);
      });
      if (activeView === "movies") {
        loadMoviePosters().then(posters => {
          grid.querySelectorAll(".library-poster[data-movie-title]").forEach(poster => {
            const src = posters[poster.dataset.movieTitle];
            const image = poster.querySelector(".catalog-poster-image");
            if (src && image) image.src = src;
          });
        });
      }
    }
    function showView(view) {
      activeView = view;
      document.querySelectorAll(".nav-link").forEach(link => {
        const selected = link.dataset.view === view;
        link.classList.toggle("active", selected);
        link.setAttribute("aria-current", selected ? "page" : "false");
      });
      homeSections.forEach(section => { section.hidden = view !== "home"; });
      library.hidden = view === "home";
      if (view === "home") {
        window.scrollTo({top:0,behavior:"smooth"});
        return;
      }
      if (catalogs[view]) {
        pageTitle.textContent = catalogs[view].title;
        pageDescription.textContent = catalogs[view].description;
        activeFilter = "All";
        activeQuery = "";
        searchInput.value = "";
        renderFilters();
        renderCards();
      } else if (view === "my-list" || view === "history") {
        pageTitle.textContent = view === "my-list" ? "My List" : "Continue Watching";
        pageDescription.textContent = view === "my-list" ? "Your saved movies and shows." : "Your recently watched titles will appear here.";
        filters.replaceChildren();
        grid.replaceChildren();
        let saved = [];
        try { saved = JSON.parse(localStorage.getItem("cinematic-my-list") || "[]"); } catch {}
        if (view === "history") {
          renderHistoryCards();
        } else if (view === "my-list" && saved.length) {
          saved.forEach(entry => {
            const item = [entry.title,entry.year,entry.genre,entry.overview,entry.art,"",entry.posterPath,entry.tmdbId,entry.seasons || []];
            const card = document.createElement("article");
            card.className = "library-card";
            const poster = document.createElement("div");
            poster.className = "library-poster";
            if (entry.posterPath) {
              const img = document.createElement("img");
              img.className = "catalog-poster-image";
              img.src = "https://image.tmdb.org/t/p/w500" + entry.posterPath;
              img.alt = entry.title + " poster";
              poster.appendChild(img);
            }
            const name = document.createElement("strong");
            name.textContent = entry.title;
            poster.appendChild(name);
            const meta = document.createElement("div");
            meta.className = "library-card-meta";
            meta.textContent = [entry.year,entry.genre].filter(Boolean).join(" • ");
            card.append(poster,meta);
            card.addEventListener("click",() => openTitleDetails(item,entry.type));
            grid.appendChild(card);
          });
        } else {
          grid.innerHTML = '<div class="empty-state"><span class="empty-mark">C</span><h2>' + ("Your list is empty") + '</h2><p>' + ("Save titles with the Add to My List button.") + '</p></div>';
        }
      } else {
        return showView("home");
      }
      window.scrollTo({top:0,behavior:"smooth"});
    }

    window.addEventListener("storage", event => { if (event.key === CONTINUE_KEY) refreshContinueWatchingViews(); });
    document.addEventListener("click", event => {
      const control = event.target.closest("[data-view]");
      if (!control) return;
      event.preventDefault();
      showView(control.dataset.view);
    });
    searchInput.addEventListener("input", event => {
      activeQuery = event.target.value.trim().toLowerCase();
      if (catalogs[activeView]) renderCards();
    });
    document.getElementById("search-button")?.addEventListener("click", () => {
      if (!catalogs[activeView]) showView("movies");
      searchInput.focus();
      searchInput.scrollIntoView({behavior:"smooth",block:"center"});
    });
    document.querySelector(".brand")?.addEventListener("click", event => { event.preventDefault(); showView("home"); });
    document.querySelector(".mobile-brand")?.addEventListener("click", () => showView("home"));
    window.cinematicShowView = showView;
    loadTmdbCatalog();
    syncSimklPlayback();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();