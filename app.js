document.addEventListener("DOMContentLoaded", () => {
  const homeSections = [...document.querySelectorAll(".main-content > .hero, .main-content > .catalog-section, .main-content > .footer")];
  const library = document.getElementById("library-view");
  const pageTitle = document.getElementById("library-title");
  const pageDescription = document.getElementById("library-description");
  const grid = document.getElementById("library-grid");
  const filters = document.getElementById("library-filters");
  const searchInput = document.getElementById("library-search");
  const navLinks = [...document.querySelectorAll(".nav-link")];

  const catalogs = {
    movies: {
      title: "Movies",
      description: "Big stories. All in one place.",
      filters: ["All", "Action", "Adventure", "Drama", "Sci-Fi", "Animation"],
      items: [
        ["Dune: Part Two", "2024", "Sci-Fi", "Epic science fiction", "linear-gradient(145deg,#d2a36b,#42352d 58%,#11151e)"],
        ["Spider-Man: Across the Spider-Verse", "2023", "Animation", "Animated adventure", "linear-gradient(145deg,#e65b4c,#402c66 60%,#11121d)"],
        ["Oppenheimer", "2023", "Drama", "Historical drama", "linear-gradient(145deg,#d68a45,#482a24 58%,#11121a)"],
        ["Interstellar", "2014", "Sci-Fi", "Science fiction", "linear-gradient(145deg,#8d9eae,#29394c 58%,#090d16)"],
        ["The Batman", "2022", "Action", "Superhero crime thriller", "linear-gradient(145deg,#a23c35,#25202a 58%,#08090d)"],
        ["Godzilla Minus One", "2023", "Action", "Monster action drama", "linear-gradient(145deg,#8794a0,#34414b 58%,#090b10)"],
        ["Top Gun: Maverick", "2022", "Action", "Action drama", "linear-gradient(145deg,#9a8870,#34404b 58%,#0a0d12)"],
        ["The Super Mario Bros. Movie", "2023", "Adventure", "Animated adventure", "linear-gradient(145deg,#68b7d5,#4c6c49 58%,#10141a)"],
        ["John Wick: Chapter 4", "2023", "Action", "Action thriller", "linear-gradient(145deg,#8b5c74,#292b45 58%,#08090d)"],
        ["Inside Out 2", "2024", "Animation", "Animated family film", "linear-gradient(145deg,#e9a5a0,#6d72ad 58%,#17172a)"],
        ["The Lord of the Rings: The Fellowship of the Ring", "2001", "Adventure", "Fantasy adventure", "linear-gradient(145deg,#9b9662,#3c4938 58%,#10130e)"],
        ["Everything Everywhere All at Once", "2022", "Sci-Fi", "Sci-fi adventure", "linear-gradient(145deg,#b77db9,#4c456f 58%,#11111b)"]
      ]
    },
    series: {
      title: "TV Shows",
      description: "Your next series starts here.",
      filters: ["All", "Drama", "Sci-Fi", "Fantasy", "Crime", "Animation"],
      items: [
        ["Stranger Things", "2016–", "Sci-Fi", "Mystery and science fiction", "linear-gradient(145deg,#a34b36,#34233a 58%,#09090e)"],
        ["Breaking Bad", "2008–2013", "Crime", "Crime drama", "linear-gradient(145deg,#b9a16c,#4a5137 58%,#11130f)"],
        ["The Last of Us", "2023–", "Drama", "Post-apocalyptic drama", "linear-gradient(145deg,#81906b,#374438 58%,#10140f)"],
        ["Arcane", "2021–", "Animation", "Animated fantasy drama", "linear-gradient(145deg,#bd7c9c,#42446b 58%,#11121c)"],
        ["Wednesday", "2022–", "Fantasy", "Supernatural mystery", "linear-gradient(145deg,#8b83a3,#343344 58%,#0d0d13)"],
        ["Fallout", "2024–", "Sci-Fi", "Post-apocalyptic adventure", "linear-gradient(145deg,#c49b5e,#666044 58%,#17170f)"],
        ["One Piece", "2023–", "Adventure", "Live-action adventure", "linear-gradient(145deg,#6e9ca7,#3e5a68 58%,#10161b)"],
        ["The Boys", "2019–", "Drama", "Superhero satire", "linear-gradient(145deg,#bd5749,#3d2b37 58%,#100d12)"],
        ["House of the Dragon", "2022–", "Fantasy", "Fantasy drama", "linear-gradient(145deg,#b66e4b,#49323a 58%,#0e0d12)"],
        ["Severance", "2022–", "Sci-Fi", "Mystery thriller", "linear-gradient(145deg,#9eb4b1,#44565c 58%,#101518)"],
        ["Squid Game", "2021–", "Drama", "Survival thriller", "linear-gradient(145deg,#cf777e,#594052 58%,#141018)"],
        ["Loki", "2021–2023", "Sci-Fi", "Superhero fantasy", "linear-gradient(145deg,#9ca56c,#465444 58%,#10150f)"]
      ]
    },
    anime: {
      title: "Anime",
      description: "Explore series and films from the world of anime.",
      filters: ["All", "Action", "Adventure", "Fantasy", "Drama", "Sci-Fi"],
      items: [
        ["Solo Leveling", "2024–", "Action", "Fantasy action", "linear-gradient(145deg,#647da6,#252e4d 58%,#090b13)"],
        ["Jujutsu Kaisen", "2020–", "Action", "Supernatural action", "linear-gradient(145deg,#9b7db5,#3b3156 58%,#100d18)"],
        ["Demon Slayer", "2019–", "Action", "Fantasy adventure", "linear-gradient(145deg,#b85f4c,#3b5262 58%,#0e1118)"],
        ["One Piece", "1999–", "Adventure", "Pirate adventure", "linear-gradient(145deg,#5d9bb1,#34566c 58%,#0c1119)"],
        ["Naruto Shippuden", "2007–2017", "Adventure", "Ninja adventure", "linear-gradient(145deg,#d78c4c,#67402d 58%,#15100e)"],
        ["Attack on Titan", "2013–2023", "Drama", "Dark fantasy drama", "linear-gradient(145deg,#a58b70,#4a4944 58%,#101112)"],
        ["Frieren: Beyond Journey's End", "2023–", "Fantasy", "Fantasy adventure", "linear-gradient(145deg,#a6b9b0,#536e75 58%,#11171a)"],
        ["Chainsaw Man", "2022–", "Action", "Dark action", "linear-gradient(145deg,#c45e4e,#4b2e32 58%,#100d10)"],
        ["My Hero Academia", "2016–", "Action", "Superhero adventure", "linear-gradient(145deg,#83a36e,#3d5948 58%,#0d130f)"],
        ["Bleach: Thousand-Year Blood War", "2022–", "Action", "Supernatural action", "linear-gradient(145deg,#9b8cb6,#48405f 58%,#100e17)"],
        ["Spy x Family", "2022–", "Comedy", "Spy comedy", "linear-gradient(145deg,#c8a17c,#5a514b 58%,#141311)"],
        ["Death Note", "2006–2007", "Drama", "Psychological thriller", "linear-gradient(145deg,#9a9aa4,#393945 58%,#0c0c12)"]
      ]
    }
  };

  let activeView = "home";
  let activeFilter = "All";
  let activeQuery = "";

  function showView(view) {
    activeView = view;
    navLinks.forEach(link => link.classList.toggle("active", link.dataset.view === view));
    homeSections.forEach(section => section.hidden = view !== "home");
    library.hidden = view === "home";
    if (view === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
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
    } else {
      pageTitle.textContent = view === "my-list" ? "My List" : "Continue Watching";
      pageDescription.textContent = view === "my-list" ? "Titles you save will appear here." : "Your recently watched titles will appear here.";
      filters.innerHTML = "";
      grid.innerHTML = '<div class="empty-state"><span class="empty-mark">C</span><h2>Nothing here yet</h2><p>This space will fill up as you use CINEMATIC.</p></div>';
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderFilters() {
    const data = catalogs[activeView];
    filters.innerHTML = "";
    data.filters.forEach(name => {
      const button = document.createElement("button");
      button.className = "filter-chip" + (name === activeFilter ? " selected" : "");
      button.textContent = name;
      button.addEventListener("click", () => {
        activeFilter = name;
        renderFilters();
        renderCards();
      });
      filters.appendChild(button);
    });
  }

  function renderCards() {
    const data = catalogs[activeView];
    const results = data.items.filter(item => {
      const matchesFilter = activeFilter === "All" || item[2] === activeFilter;
      const matchesQuery = (item[0] + " " + item[2] + " " + item[3]).toLowerCase().includes(activeQuery);
      return matchesFilter && matchesQuery;
    });
    grid.innerHTML = "";
    if (!results.length) {
      grid.innerHTML = '<div class="empty-state"><h2>No matches found</h2><p>Try another title or category.</p></div>';
      return;
    }
    results.forEach(([title, year, genre, detail, art]) => {
      const card = document.createElement("article");
      card.className = "library-card";
      const poster = document.createElement("div");
      poster.className = "library-poster";
      poster.style.background = art;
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
      info.textContent = year + "  •  " + genre;
      meta.append(name, info);
      card.append(poster, meta);
      grid.appendChild(card);
    });
  }

  navLinks.forEach(link => link.addEventListener("click", () => showView(link.dataset.view)));
  document.querySelectorAll('[data-view]:not(.nav-link)').forEach(link => link.addEventListener("click", () => showView(link.dataset.view)));
  document.getElementById("explore-button")?.addEventListener("click", () => showView("movies"));
  searchInput.addEventListener("input", event => {
    activeQuery = event.target.value.trim().toLowerCase();
    renderCards();
  });
  document.getElementById("search-button")?.addEventListener("click", () => {
    if (catalogs[activeView]) {
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      showView("movies");
      searchInput.focus();
    }
  });
  document.querySelector(".brand")?.addEventListener("click", event => {
    event.preventDefault();
    showView("home");
  });
  document.querySelector(".mobile-brand")?.addEventListener("click", () => showView("home"));
});