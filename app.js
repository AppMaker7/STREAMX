(() => {
  function init() {
    const homeSections = [...document.querySelectorAll(".main-content > .hero, .main-content > .catalog-section, .main-content > .footer")];
    const library = document.getElementById("library-view");
    const pageTitle = document.getElementById("library-title");
    const pageDescription = document.getElementById("library-description");
    const grid = document.getElementById("library-grid");
    const filters = document.getElementById("library-filters");
    const searchInput = document.getElementById("library-search");
    if (!library || !pageTitle || !pageDescription || !grid || !filters || !searchInput) {
      console.error("CINEMATIC: library markup is missing.");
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

    const marvelMovies = [["Iron Man","2008",1],["The Incredible Hulk","2008",1],["Iron Man 2","2010",1],["Thor","2011",1],["Captain America: The First Avenger","2011",1],["The Avengers","2012",1],["Iron Man 3","2013",2],["Thor: The Dark World","2013",2],["Captain America: The Winter Soldier","2014",2],["Guardians of the Galaxy","2014",2],["Avengers: Age of Ultron","2015",2],["Ant-Man","2015",2],["Captain America: Civil War","2016",3],["Doctor Strange","2016",3],["Guardians of the Galaxy Vol. 2","2017",3],["Spider-Man: Homecoming","2017",3],["Thor: Ragnarok","2017",3],["Black Panther","2018",3],["Avengers: Infinity War","2018",3],["Ant-Man and the Wasp","2018",3],["Captain Marvel","2019",3],["Avengers: Endgame","2019",3],["Spider-Man: Far From Home","2019",3],["Black Widow","2021",4],["Shang-Chi and the Legend of the Ten Rings","2021",4],["Eternals","2021",4],["Spider-Man: No Way Home","2021",4],["Doctor Strange in the Multiverse of Madness","2022",4],["Thor: Love and Thunder","2022",4],["Black Panther: Wakanda Forever","2022",4],["Ant-Man and the Wasp: Quantumania","2023",5],["Guardians of the Galaxy Vol. 3","2023",5],["The Marvels","2023",5],["Deadpool & Wolverine","2024",5],["Captain America: Brave New World","2025",5],["Thunderbolts*","2025",5],["The Fantastic Four: First Steps","2025",6],["Spider-Man: Brand New Day","2026",6],["Avengers: Doomsday","2026",6]];
    const posterPages = {"Iron Man":"Iron Man (2008 film)","The Incredible Hulk":"The Incredible Hulk (film)","Iron Man 2":"Iron Man 2","Thor":"Thor (film)","Captain America: The First Avenger":"Captain America: The First Avenger","The Avengers":"The Avengers (2012 film)","Iron Man 3":"Iron Man 3","Thor: The Dark World":"Thor: The Dark World","Captain America: The Winter Soldier":"Captain America: The Winter Soldier","Guardians of the Galaxy":"Guardians of the Galaxy (film)","Avengers: Age of Ultron":"Avengers: Age of Ultron","Ant-Man":"Ant-Man (film)","Captain America: Civil War":"Captain America: Civil War","Doctor Strange":"Doctor Strange (2016 film)","Guardians of the Galaxy Vol. 2":"Guardians of the Galaxy Vol. 2","Spider-Man: Homecoming":"Spider-Man: Homecoming","Thor: Ragnarok":"Thor: Ragnarok","Black Panther":"Black Panther (film)","Avengers: Infinity War":"Avengers: Infinity War","Ant-Man and the Wasp":"Ant-Man and the Wasp","Captain Marvel":"Captain Marvel (film)","Avengers: Endgame":"Avengers: Endgame","Spider-Man: Far From Home":"Spider-Man: Far From Home","Black Widow":"Black Widow (2021 film)","Shang-Chi and the Legend of the Ten Rings":"Shang-Chi and the Legend of the Ten Rings (film)","Eternals":"Eternals (film)","Spider-Man: No Way Home":"Spider-Man: No Way Home","Doctor Strange in the Multiverse of Madness":"Doctor Strange in the Multiverse of Madness","Thor: Love and Thunder":"Thor: Love and Thunder","Black Panther: Wakanda Forever":"Black Panther: Wakanda Forever","Ant-Man and the Wasp: Quantumania":"Ant-Man and the Wasp: Quantumania","Guardians of the Galaxy Vol. 3":"Guardians of the Galaxy Vol. 3","The Marvels":"The Marvels (film)","Deadpool & Wolverine":"Deadpool & Wolverine","Captain America: Brave New World":"Captain America: Brave New World","Thunderbolts*":"Thunderbolts* (film)","The Fantastic Four: First Steps":"The Fantastic Four: First Steps","Spider-Man: Brand New Day":"Spider-Man: Brand New Day","Avengers: Doomsday":"Avengers: Doomsday"};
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
              console.warn("CINEMATIC: poster unavailable for " + movieTitle, error);
            }
          }
        });
        await Promise.all(workers);
        return map;
      })().catch(error => {
        console.warn("CINEMATIC: poster artwork could not be loaded.", error);
        return {};
      });
      return marvelPostersPromise;
    }
    function renderMarvelCollection() {
      const section = document.createElement("section");
      section.className = "marvel-collection";
      const heading = document.createElement("div");
      heading.className = "marvel-heading";
      heading.innerHTML = '<div><p class="section-kicker">THE MARVEL CINEMATIC UNIVERSE</p><h2>Marvel Collection</h2><p>Every MCU movie in theatrical release order — from the beginning to Doomsday.</p></div><span class="marvel-count">39 FILMS</span>';
      const track = document.createElement("div");
      track.className = "marvel-track";
      let lastPhase = 0;
      marvelMovies.forEach((movie, index) => {
        const [title, year, phase] = movie;
        if (phase !== lastPhase) {
          const divider = document.createElement("div");
          divider.className = "marvel-phase";
          divider.innerHTML = '<span>PHASE</span><strong>' + phase + '</strong>';
          track.appendChild(divider);
          lastPhase = phase;
        }
        const card = document.createElement("article");
        card.className = "marvel-card";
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
        const entries = catalogs.movies.items.filter(item => item[5]).map(item => [item[0], item[5]]);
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
              console.warn("CINEMATIC: movie poster unavailable for " + movieTitle, error);
            }
          }
        });
        await Promise.all(workers);
        return map;
      })().catch(error => {
        console.warn("CINEMATIC: movie artwork could not be loaded.", error);
        return {};
      });
      return moviePostersPromise;
    }

    async function loadTmdbCatalog() {
      try {
        const response = await fetch("./catalog.json?refresh=" + Date.now(), {cache:"no-store"});
        if (!response.ok) throw new Error("Catalog not generated yet");
        const data = await response.json();
        const toItems = items => (items || []).map(item => [
          item.title || item.name || "Untitled",
          item.year || "",
          item.genre || "Other",
          item.overview || "Discover more about this title.",
          "linear-gradient(145deg,#4a4b55,#171923 65%,#090a0e)",
          "",
          item.poster || "",
          item.id || null,
          item.seasons || []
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
        console.info("CINEMATIC: catalog loaded", {
          movies: catalogs.movies.items.length,
          series: catalogs.series.items.length,
          anime: catalogs.anime.items.length,
          generatedAt: data.generated_at || null
        });
      } catch (error) {
        console.warn("CINEMATIC: using built-in catalog until the TMDB catalog is generated.", error);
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
      const [title, year, genre, overview, art, wikiTitle, posterPath, tmdbId, seasons] = item;
      document.querySelector(".title-detail-overlay")?.remove();
      const overlay = document.createElement("div");
      overlay.className = "title-detail-overlay";
      const panel = document.createElement("section");
      panel.className = "title-detail-panel";
      const poster = document.createElement("div");
      poster.className = "title-detail-poster";
      if (posterPath) poster.style.backgroundImage = "url(https://image.tmdb.org/t/p/w780" + posterPath + ")";
      else poster.style.background = art;
      const content = document.createElement("div");
      content.className = "title-detail-content";
      const close = document.createElement("button");
      close.className = "detail-close";
      close.type = "button";
      close.textContent = "×";
      close.setAttribute("aria-label","Close details");
      close.addEventListener("click", () => overlay.remove());
      const kicker = document.createElement("p");
      kicker.className = "section-kicker";
      kicker.textContent = type === "movies" ? "CINEMATIC FILM" : type === "anime" ? "CINEMATIC ANIME" : "CINEMATIC SERIES";
      const heading = document.createElement("h2");
      heading.textContent = title;
      const meta = document.createElement("p");
      meta.className = "detail-meta";
      meta.textContent = [year,genre].filter(Boolean).join("  •  ");
      const description = document.createElement("p");
      description.className = "detail-overview";
      description.textContent = overview || "No overview is available for this title yet.";
      const save = document.createElement("button");
      save.className = "primary-button detail-save";
      save.type = "button";
      const saved = () => {
        try { return JSON.parse(localStorage.getItem("cinematic-my-list") || "[]"); }
        catch { return []; }
      };
      const updateSaveLabel = () => {
        save.textContent = saved().some(entry => entry.title === title && entry.type === type) ? "✓  IN MY LIST" : "+  ADD TO MY LIST";
      };
      updateSaveLabel();
      save.addEventListener("click", () => {
        const list = saved();
        const index = list.findIndex(entry => entry.title === title && entry.type === type);
        if (index >= 0) list.splice(index,1);
        else list.push({title,year,genre,overview,art,posterPath,type,tmdbId,seasons});
        localStorage.setItem("cinematic-my-list",JSON.stringify(list));
        updateSaveLabel();
      });
      if (type === "movies") {
        const watchMovie = document.createElement("button");
        watchMovie.className = "primary-button";
        watchMovie.type = "button";
        watchMovie.textContent = "▶  WATCH MOVIE";
        watchMovie.style.margin = "8px 0 4px";
        watchMovie.style.minHeight = "48px";
        watchMovie.addEventListener("click", () => {
          const params = new URLSearchParams({type:"movie",id:String(tmdbId || "")});
          window.location.href = "./player.html?" + params.toString();
        });
        content.append(kicker,heading,meta,description,watchMovie,save);
      } else {
        content.append(kicker,heading,meta,description,save);
      }
      if (type === "series" || type === "anime") {
        const episodes = document.createElement("button");
        episodes.className = "secondary-button";
        episodes.type = "button";
        episodes.textContent = "BROWSE EPISODES";
        episodes.style.marginTop = "12px";
        episodes.addEventListener("click", () => {
          const params = new URLSearchParams({type:type === "anime" ? "anime" : "tv",id:String(tmdbId || "")});
          window.location.href = "./player.html?" + params.toString();
        });
        content.appendChild(episodes);
      }
      panel.append(poster,content,close);
      overlay.appendChild(panel);
      overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
      document.addEventListener("keydown", function closeOnEscape(event) {
        if (event.key === "Escape") { overlay.remove(); document.removeEventListener("keydown",closeOnEscape); }
      });
      document.body.appendChild(overlay);
    }


    function openEpisodeBrowser(title, posterPath, tmdbId, seasons) {
      document.querySelector(".episode-browser-overlay")?.remove();
      const overlay = document.createElement("div");
      overlay.className = "episode-browser-overlay";
      const shell = document.createElement("section");
      shell.className = "episode-browser";
      const top = document.createElement("header");
      top.className = "episode-browser-top";
      const back = document.createElement("button");
      back.className = "episode-back";
      back.type = "button";
      back.textContent = "← BACK TO DETAILS";
      back.addEventListener("click", () => overlay.remove());
      const brand = document.createElement("span");
      brand.className = "episode-brand";
      brand.textContent = "CINEMATIC";
      top.append(back, brand);
      const body = document.createElement("div");
      body.className = "episode-browser-body";
      const watch = document.createElement("div");
      watch.className = "episode-watch";
      const player = document.createElement("div");
      player.className = "cinematic-player";
      const frame = document.createElement("iframe");
      frame.className = "cinematic-embed-test";
      frame.title = title + " episode — embedded Flixer test";
      const showId = Number(tmdbId);
      const availableSeasons = Array.isArray(seasons)
        ? seasons.filter(entry => Number(entry.season_number) > 0)
        : [];
      const episodeUrl = (seasonNumber, episodeNumber) =>
        "https://flixer.gd/watch/tv/" + showId + "/" + seasonNumber + "/" + episodeNumber;
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-presentation");
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      if (Number.isInteger(showId) && showId > 0 && availableSeasons.length) {
        frame.src = episodeUrl(availableSeasons[0].season_number, 1);
      } else {
        emptyTitle.textContent = "Episode information unavailable";
        emptyText.textContent = "This title is missing its Flixer ID or season metadata.";
      }
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      const empty = document.createElement("div");
      empty.className = "player-empty";
      const playMark = document.createElement("span");
      playMark.className = "player-play-mark";
      playMark.textContent = "▶";
      const emptyTitle = document.createElement("h2");
      emptyTitle.textContent = "Flixer embed test";
      const emptyText = document.createElement("p");
      emptyText.textContent = "If Flixer permits embedding, its page should appear above. A visible page does not yet confirm that video playback works.";
      empty.append(playMark, emptyTitle, emptyText);
      player.append(frame, empty);
      const now = document.createElement("div");
      now.className = "now-playing";
      const nowTitle = document.createElement("h1");
      nowTitle.textContent = title;
      const nowEpisode = document.createElement("p");
      nowEpisode.textContent = "Select an episode to begin";
      now.append(nowTitle, nowEpisode);
      watch.append(player, now);
      const side = document.createElement("aside");
      side.className = "episode-list-panel";
      const sideHeading = document.createElement("div");
      sideHeading.className = "episode-list-heading";
      const heading = document.createElement("h2");
      heading.textContent = "Episodes";
      const season = document.createElement("select");
      season.className = "season-select";
      season.setAttribute("aria-label","Choose season");
      availableSeasons.forEach(entry => {
        const option = document.createElement("option");
        option.value = String(entry.season_number);
        option.textContent = entry.name || ("Season " + entry.season_number);
        season.appendChild(option);
      });
      sideHeading.append(heading,season);
      const list = document.createElement("div");
      list.className = "episode-list";
      const renderEpisodes = () => {
        list.replaceChildren();
        const seasonInfo = availableSeasons.find(entry => Number(entry.season_number) === Number(season.value));
        const episodeCount = Math.max(0, Number(seasonInfo?.episode_count) || 0);
        for (let n = 1; n <= episodeCount; n++) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "episode-row" + (n === 1 ? " selected" : "");
          const number = document.createElement("span");
          number.className = "episode-number";
          number.textContent = String(n).padStart(2,"0");
          const details = document.createElement("span");
          details.className = "episode-row-copy";
          const name = document.createElement("strong");
          name.textContent = "Episode " + n;
          const meta = document.createElement("small");
          meta.textContent = "Season " + season.value;
          details.append(name,meta);
          button.append(number,details);
          button.addEventListener("click", () => {
            list.querySelectorAll(".episode-row").forEach(row => row.classList.remove("selected"));
            button.classList.add("selected");
            nowEpisode.textContent = "Season " + season.value + " · Episode " + n;
            emptyTitle.textContent = "Season " + season.value + " · Episode " + n;
            frame.src = episodeUrl(Number(season.value), n);
          });
          list.appendChild(button);
        }
        nowEpisode.textContent = episodeCount
          ? "Season " + season.value + " · Episode 1"
          : "No episodes listed for this season.";
        if (episodeCount) {
          emptyTitle.textContent = "Flixer embed";
          frame.src = episodeUrl(Number(season.value), 1);
        }
      };
      season.addEventListener("change",renderEpisodes);
      renderEpisodes();
      side.append(sideHeading,list);
      body.append(watch,side);
      shell.append(top,body);
      overlay.append(shell);
      overlay.addEventListener("click",event => { if (event.target === overlay) overlay.remove(); });
      document.body.appendChild(overlay);
    }

    function openMoviePlayer(title, posterPath, tmdbId) {
      document.querySelector(".episode-browser-overlay")?.remove();
      const overlay = document.createElement("div");
      overlay.className = "episode-browser-overlay";
      const shell = document.createElement("section");
      shell.className = "episode-browser";
      const top = document.createElement("header");
      top.className = "episode-browser-top";
      const back = document.createElement("button");
      back.className = "episode-back";
      back.type = "button";
      back.textContent = "← BACK TO DETAILS";
      back.addEventListener("click", () => overlay.remove());
      const brand = document.createElement("span");
      brand.className = "episode-brand";
      brand.textContent = "CINEMATIC";
      top.append(back, brand);

      const body = document.createElement("div");
      body.className = "movie-player-body";
      const player = document.createElement("div");
      player.className = "cinematic-player movie-player-frame";
      const frame = document.createElement("iframe");
      frame.className = "cinematic-embed-test";
      frame.title = title + " — Flixer movie player";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-presentation");
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";

      const movieId = Number(tmdbId);
      const empty = document.createElement("div");
      empty.className = "player-empty";
      const emptyTitle = document.createElement("h2");
      const emptyText = document.createElement("p");
      if (Number.isInteger(movieId) && movieId > 0) {
        frame.src = "https://flixer.gd/watch/movie/" + movieId;
        emptyTitle.textContent = "Loading " + title;
        emptyText.textContent = "The movie player is loading.";
      } else {
        emptyTitle.textContent = "Movie unavailable";
        emptyText.textContent = "This title is missing its TMDB movie ID.";
      }
      empty.append(emptyTitle, emptyText);
      player.append(frame, empty);

      const info = document.createElement("div");
      info.className = "now-playing";
      const heading = document.createElement("h1");
      heading.textContent = title;
      const meta = document.createElement("p");
      meta.textContent = "FEATURE FILM";
      info.append(heading, meta);
      body.append(player, info);
      shell.append(top, body);
      overlay.append(shell);
      overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
      document.body.appendChild(overlay);
    }

    function installEpisodeStyles() {
      if (document.getElementById("cinematic-episode-styles")) return;
      const style = document.createElement("style");
      style.id = "cinematic-episode-styles";
      style.textContent = `
      .episode-browser-overlay{position:fixed;z-index:1200;inset:0;background:#08090d;overflow:auto}
      .episode-browser{min-height:100vh;color:#f6f4ef;background:radial-gradient(ellipse at 70% 0%,#25232a 0,transparent 42%),#08090d}
      .episode-browser-top{height:66px;padding:0 4vw;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff16}
      .episode-back{border:0;background:none;color:#d5c5a8;font-size:10px;font-weight:800;letter-spacing:.12em;cursor:pointer;padding:12px 0}
      .episode-brand{font-size:12px;font-weight:900;letter-spacing:.2em}
      .episode-browser-body{max-width:1500px;margin:0 auto;padding:34px 4vw 60px;display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:28px}
      .movie-player-body{max-width:1500px;margin:0 auto;padding:34px 4vw 60px;display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
      .movie-player-frame{width:100%}
      .cinematic-player{position:relative;aspect-ratio:16/9;background:radial-gradient(ellipse at center,#222630,#08090d 72%);border:1px solid #ffffff1b;border-radius:7px;overflow:hidden;display:grid;place-items:center}
      .cinematic-embed-test{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}.cinematic-video{width:100%;height:100%;background:#000;object-fit:contain}.cinematic-video[hidden]{display:none}
      .player-empty{text-align:center;max-width:390px;padding:24px}.player-play-mark{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 20px;border:1px solid #c6a36a;border-radius:50%;color:#c6a36a;font-size:20px;padding-left:4px}
      .player-empty h2{font-size:clamp(20px,3vw,30px);margin:0 0 10px}.player-empty p{font-size:13px;line-height:1.7;color:#aeb1bb;margin:0}
      .now-playing{padding:22px 2px}.now-playing h1{font-size:clamp(22px,3vw,34px);margin:0 0 7px;letter-spacing:-.04em}.now-playing p{color:#b5a17e;font-size:12px;margin:0}
      .episode-list-panel{background:#111319;border:1px solid #ffffff16;border-radius:7px;padding:19px;align-self:start}
      .episode-list-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:15px}.episode-list-heading h2{font-size:19px;margin:0}
      .season-select{background:#20232c;color:#fff;border:1px solid #ffffff25;border-radius:4px;padding:9px;font-size:11px}
      .episode-list{display:grid;gap:7px;max-height:570px;overflow:auto}
      .episode-row{display:flex;align-items:center;gap:13px;text-align:left;padding:13px;background:#ffffff06;border:1px solid transparent;border-radius:4px;color:#fff;cursor:pointer;min-height:58px}
      .episode-row:hover,.episode-row.selected{background:#c6a36a16;border-color:#c6a36a88}
      .episode-number{font-size:17px;color:#c6a36a;font-weight:700}.episode-row-copy{display:grid;gap:5px}.episode-row-copy strong{font-size:12px}.episode-row-copy small{font-size:10px;color:#9296a1}
      @media(max-width:850px){.episode-browser-body{grid-template-columns:1fr;gap:12px;padding-top:18px}.episode-list-panel{order:2}.episode-list{max-height:310px}.episode-browser-top{height:58px}}
      `;
      document.head.appendChild(style);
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
        if (view === "my-list" && saved.length) {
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
          grid.innerHTML = '<div class="empty-state"><span class="empty-mark">C</span><h2>' + (view === "my-list" ? "Your list is empty" : "Nothing here yet") + '</h2><p>' + (view === "my-list" ? "Save titles with the Add to My List button." : "Your recently watched titles will appear here.") + '</p></div>';
        }
      } else {
        return showView("home");
      }
      window.scrollTo({top:0,behavior:"smooth"});
    }

    document.addEventListener("click", event => {
      const control = event.target.closest("[data-view]");
      if (!control) return;
      event.preventDefault();
      showView(control.dataset.view);
    });
    document.getElementById("explore-button")?.addEventListener("click", () => showView("movies"));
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
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();