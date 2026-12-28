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

    const mcuTimeline = [
      ["Eyes of Wakanda","2025","tv",202421,1,"EARLIEST STORIES",[4]],
      ["Captain America: The First Avenger","1943","movie",1771,1,"",[]],
      ["Agent Carter","1946","tv",61550,1,"",[8,10]],
      ["The Fantastic Four: First Steps","1960s","movie",617126,1,"",[]],
      ["Captain Marvel","1995","movie",299537,1,"",[]],
      ["Iron Man","2010","movie",1726,1,"THE AVENGERS ERA",[]],
      ["Iron Man 2","2011","movie",10138,1,"",[]],
      ["The Incredible Hulk","2011","movie",1724,1,"",[]],
      ["Thor","2011","movie",10195,1,"",[]],
      ["The Avengers","2012","movie",24428,1,"",[]],
      ["Thor: The Dark World","2013","movie",76338,1,"",[]],
      ["Iron Man 3","2013","movie",68721,1,"",[]],
      ["Captain America: The Winter Soldier","2014","movie",100402,1,"",[]],
      ["Guardians of the Galaxy","2014","movie",118340,1,"",[]],
      ["Guardians of the Galaxy Vol. 2","2014","movie",283995,1,"",[]],
      ["Daredevil","2015","tv",61852,1,"DEFENDERS & CIVIL WAR",[13,13,13]],
      ["Jessica Jones","2015","tv",38472,1,"",[13,13,13]],
      ["Avengers: Age of Ultron","2015","movie",99861,1,"",[]],
      ["Ant-Man","2015","movie",102899,1,"",[]],
      ["Daredevil","2016","tv",61852,2,"",[13,13,13]],
      ["Luke Cage","2016","tv",62127,1,"",[13,13]],
      ["Iron Fist","2017","tv",65930,1,"",[13,10]],
      ["The Defenders","2017","tv",68421,1,"",[8]],
      ["Captain America: Civil War","2016","movie",271110,1,"",[]],
      ["Your Friendly Neighborhood Spider-Man","Alternate timeline","tv",202879,1,"",[10]],
      ["Black Widow","2016","movie",497698,1,"",[]],
      ["Black Panther","2016","movie",284054,1,"",[]],
      ["Spider-Man: Homecoming","2016","movie",315635,1,"",[]],
      ["The Punisher","2017","tv",67178,1,"",[13,13]],
      ["Doctor Strange","2016–2017","movie",284052,1,"",[]],
      ["Jessica Jones","2018","tv",38472,2,"",[13,13,13]],
      ["Luke Cage","2018","tv",62127,2,"",[13,13]],
      ["Iron Fist","2018","tv",65930,2,"",[13,10]],
      ["Daredevil","2018","tv",61852,3,"",[13,13,13]],
      ["Thor: Ragnarok","2017","movie",284053,1,"",[]],
      ["The Punisher","2019","tv",67178,2,"",[13,13]],
      ["Jessica Jones","2019","tv",38472,3,"",[13,13,13]],
      ["Ant-Man and the Wasp","2018","movie",363088,1,"",[]],
      ["Avengers: Infinity War","2018","movie",299536,1,"INFINITY SAGA FINALE",[]],
      ["Avengers: Endgame","2023","movie",299534,1,"",[]],
      ["Marvel Zombies","Alternate timeline","tv",138505,1,"AFTER THE BLIP",[4]],
      ["WandaVision","2023","tv",85271,1,"",[9]],
      ["Loki","Outside time","tv",84958,1,"",[6,6]],
      ["Deadpool & Wolverine","Multiverse","movie",533535,1,"",[]],
      ["Shang-Chi and the Legend of the Ten Rings","2024","movie",566525,1,"",[]],
      ["The Falcon and the Winter Soldier","2024","tv",88396,1,"",[6]],
      ["Spider-Man: Far From Home","2024","movie",429617,1,"",[]],
      ["Eternals","2024","movie",524434,1,"",[]],
      ["Spider-Man: No Way Home","2024","movie",634649,1,"",[]],
      ["Doctor Strange in the Multiverse of Madness","2024","movie",453395,1,"",[]],
      ["Hawkeye","2024","tv",88329,1,"",[6]],
      ["What If...?","Alternate timelines","tv",91363,1,"MULTIVERSE SAGA",[9,9,8]],
      ["Moon Knight","2025","tv",92749,1,"",[6]],
      ["Black Panther: Wakanda Forever","2025","movie",505642,1,"",[]],
      ["Echo","2025","tv",122226,1,"",[5]],
      ["She-Hulk: Attorney at Law","2025","tv",92783,1,"",[9]],
      ["Ms. Marvel","2025","tv",92782,1,"",[6]],
      ["Thor: Love and Thunder","2025","movie",616037,1,"",[]],
      ["Ironheart","2025","tv",114472,1,"",[6]],
      ["Wonder Man","2026","tv",138502,1,"",[8]],
      ["Ant-Man and the Wasp: Quantumania","2026","movie",640146,1,"",[]],
      ["Guardians of the Galaxy Vol. 3","2026","movie",447365,1,"",[]],
      ["Secret Invasion","2026","tv",114461,1,"",[6]],
      ["The Marvels","2026","movie",609681,1,"",[]],
      ["Loki","Outside time","tv",84958,2,"",[6,6]],
      ["What If...?","Alternate timelines","tv",91363,2,"",[9,9,8]],
      ["Agatha All Along","2026","tv",138501,1,"",[9]],
      ["What If...?","Alternate timelines","tv",91363,3,"",[9,9,8]],
      ["Daredevil: Born Again","2026","tv",202555,1,"ROAD TO DOOMSDAY",[9,8]],
      ["Captain America: Brave New World","2026","movie",822119,1,"",[]],
      ["Thunderbolts*","2026","movie",986056,1,"",[]],
      ["Daredevil: Born Again","2026","tv",202555,2,"",[9,8]],
      ["VisionQuest","2026","tv",213375,1,"",[8]],
      ["Spider-Man: Brand New Day","2026","movie",969681,1,"",[]],
      ["Avengers: Doomsday","2026","movie",1003596,1,"",[]]
    ];
    let mcuCatalog = null;
    const posterPages = {
      "The Avengers":"The Avengers (2012 film)",
      "The Incredible Hulk":"The Incredible Hulk (film)",
      "Captain America: The First Avenger":"Captain America: The First Avenger",
      "The Fantastic Four: First Steps":"The Fantastic Four: First Steps",
      "Agent Carter":"Agent Carter (TV series)",
      "Daredevil":"Daredevil (TV series)",
      "Jessica Jones":"Jessica Jones (TV series)",
      "Luke Cage":"Luke Cage (TV series)",
      "Iron Fist":"Iron Fist (TV series)",
      "The Defenders":"The Defenders (miniseries)",
      "The Punisher":"The Punisher (TV series)",
      "Your Friendly Neighborhood Spider-Man":"Your Friendly Neighborhood Spider-Man",
      "The Falcon and the Winter Soldier":"The Falcon and the Winter Soldier (TV series)",
      "What If...?":"What If...? (TV series)",
      "Marvel Zombies":"Marvel Zombies (TV series)",
      "WandaVision":"WandaVision",
      "Loki":"Loki (TV series)",
      "Hawkeye":"Hawkeye (miniseries)",
      "Moon Knight":"Moon Knight (TV series)",
      "Ms. Marvel":"Ms. Marvel (miniseries)",
      "She-Hulk: Attorney at Law":"She-Hulk: Attorney at Law",
      "Echo":"Echo (miniseries)",
      "Ironheart":"Ironheart (TV series)",
      "Agatha All Along":"Agatha All Along",
      "Wonder Man":"Wonder Man (miniseries)",
      "Daredevil: Born Again":"Daredevil: Born Again",
      "VisionQuest":"VisionQuest (TV series)",
      "Spider-Man: Brand New Day":"Spider-Man: Brand New Day"
    };
    let marvelPostersPromise;
    function loadMarvelPosters() {
      if (marvelPostersPromise) return marvelPostersPromise;
      marvelPostersPromise = (async () => {
        const titles = [...new Set(mcuTimeline.map(entry => entry[0]))];
        const entries = titles.map(title => [title, posterPages[title] || title]);
        const map = {};
        const summaryUrl = title =>
          "https://en.wikipedia.org/api/rest_v1/page/summary/" +
          encodeURIComponent(title.replaceAll(" ", "_"));
        let cursor = 0;
        const workers = Array.from({length: 6}, async () => {
          while (cursor < entries.length) {
            const [entryTitle, wikiTitle] = entries[cursor++];
            try {
              const response = await fetch(summaryUrl(wikiTitle), {headers: {"Accept":"application/json"}});
              if (!response.ok) continue;
              const page = await response.json();
              const image = page.originalimage?.source || page.thumbnail?.source;
              if (image) map[entryTitle.toLowerCase()] = image;
            } catch (error) {
              console.warn("Cinematic: MCU artwork unavailable for " + entryTitle, error);
            }
          }
        });
        await Promise.all(workers);
        return map;
      })().catch(error => {
        console.warn("Cinematic: MCU poster artwork could not be loaded.", error);
        return {};
      });
      return marvelPostersPromise;
    }
    function renderMarvelCollection() {
      const section = document.createElement("section");
      section.className = "marvel-collection";
      const heading = document.createElement("div");
      heading.className = "marvel-heading";
      heading.innerHTML = '<div><p class="section-kicker">THE MARVEL CINEMATIC UNIVERSE</p><h2>MCU Timeline</h2><p>Movies and series in in-universe chronological order — through Avengers: Doomsday.</p></div><span class="marvel-count">75 ENTRIES</span>';
      const track = document.createElement("div");
      track.className = "marvel-track";
      let lastEra = "";
      mcuTimeline.forEach((entry, index) => {
        const [title, year, type, id, season, era, episodeCounts] = entry;
        if (era && era !== lastEra) {
          const divider = document.createElement("div");
          divider.className = "marvel-phase";
          divider.innerHTML = '<span>STORY ERA</span><strong>' + era + '</strong>';
          track.appendChild(divider);
          lastEra = era;
        }
        const card = document.createElement("article");
        card.className = "marvel-card";
        card.tabIndex = 0;
        card.setAttribute("role","link");
        card.setAttribute("aria-label","Watch " + title + (type === "tv" ? " season " + season : ""));
        card.title = "Watch " + title;
        const poster = document.createElement("div");
        poster.className = "marvel-poster";
        poster.style.background = "linear-gradient(145deg,#4a3b30,#171923 65%,#090a0e)";
        const img = document.createElement("img");
        img.alt = title + " poster";
        img.loading = "lazy";
        img.decoding = "async";
        img.className = "marvel-poster-image";
        const fallback = document.createElement("div");
        fallback.className = "marvel-poster-fallback";
        fallback.textContent = title;
        img.addEventListener("error", () => { img.remove(); if (!poster.contains(fallback)) poster.appendChild(fallback); }, {once:true});
        poster.appendChild(img);
        const meta = document.createElement("div");
        meta.className = "marvel-card-meta";
        const number = document.createElement("span");
        number.className = "marvel-number";
        number.textContent = String(index + 1).padStart(2,"0");
        const name = document.createElement("h3");
        name.textContent = title;
        const date = document.createElement("p");
        date.textContent = type === "tv" ? "SEASON " + season + " · " + year : year;
        meta.append(number,name,date);
        card.append(poster,meta);
        const watch = () => {
          const params = new URLSearchParams({
            type,
            id:String(id),
            title,
            year:String(year),
            genre:"Marvel",
            season:String(season || 1),
            episode:"1",
            episodeCounts:(episodeCounts || []).join(",")
          });
          window.location.href = "./player.html?build=55&" + params.toString();
        };
        card.addEventListener("click",watch);
        card.addEventListener("keydown",event => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); watch(); }
        });
        track.appendChild(card);
      });
      section.append(heading,track);
      grid.appendChild(section);
      loadMarvelPosters().then(posters => {
        section.querySelectorAll(".marvel-card").forEach((card,index) => {
          const [title,,type,id] = mcuTimeline[index];
          const category = type === "movie" ? "movies" : "series";
          const catalogItem = (mcuCatalog?.[category] || []).find(item => String(item.id) === String(id));
          const image = card.querySelector("img");
          const posterPath = catalogItem?.poster;
          const src = posterPath
            ? "https://image.tmdb.org/t/p/w342" + posterPath
            : posters[title.toLowerCase()];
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
      meta.textContent=entry.type==="movie"?(compact?"Movie · Resume from start":"MOVIE"):(entry.type==="anime"?"ANIME":"TV SHOW")+" · S"+(entry.season||1)+" E"+(entry.episode||1);
      const resume=document.createElement("button"); resume.type="button"; resume.className=compact?"detail-play":"resume-label"; resume.textContent="▶  RESUME"; if(compact) resume.style.marginTop="10px";
      const remove=document.createElement("button"); remove.type="button"; remove.className="continue-remove"; remove.textContent="×"; remove.setAttribute("aria-label","Remove "+(entry.title||"title")+" from Continue Watching");
      const go=()=>{const params=new URLSearchParams({type:entry.type,id:String(entry.id)});if(entry.type!=="movie"){params.set("season",String(entry.season||1));params.set("episode",String(entry.episode||1));}window.location.href="./player.html?build=55&"+params.toString();};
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
            window.location.href = "./player.html?build=55&" + params.toString();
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
        const response = await fetch("./catalog.json?v=build55", {cache:"force-cache"});
        if (!response.ok) throw new Error("Catalog not generated yet");
        const data = await response.json();
        mcuCatalog = data;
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
        window.location.href = "./player.html?build=55&" + params.toString();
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
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();