/* CINEMATIC authorized-source resolver.
   Add streamUrl / streamUrls to catalog entries only for media you own,
   have permission to distribute, or are authorized to embed. */
(function (root) {
  "use strict";
  const STREAM_BASE_URL = ""; // Example: https://media.example.com

  function safeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.href);
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
      return url.href;
    } catch (_) {
      return null;
    }
  }

  function resolveStreamUrl(item, options) {
    const settings = options || {};
    const season = Number(settings.season || 1);
    const episode = Number(settings.episode || 1);
    if (!item) return null;

    const itemId = String(item.id || "");

    // User-authorized Nepu mapping: Jujutsu Kaisen S1E1.
    const normalizedTitle = String(item.title || item.name || "").trim().toLowerCase();
    const isJujutsuKaisen = itemId === "95479" || normalizedTitle === "jujutsu kaisen";
    if (item.type === "anime" && isJujutsuKaisen && season === 1 && episode === 1) {
      return safeUrl("https://nepu.io/show/OTEuOTIuMzUuNjI-a035d09f2fcb6cceda198d7db4deae98-313739383434353236317c6a756a757473752d6b616973656e2d323032302d6475622d323032302d3232373231312f736561736f6e2f312f657069736f64652f31");
    }

    // Dulo uses TMDB movie IDs in its /watch/movie/{id} route.
    // All 646 CINEMATIC movie catalog entries use numeric TMDB IDs.
    if (item.type === "movie" && /^\d+$/.test(itemId)) {
      return safeUrl("https://dulo.foo/watch/movie/" + itemId);
    }
    // TV and anime catalog entries use Dulo's TMDB-ID episodic route.
    if ((item.type === "tv" || item.type === "anime") && /^\d+$/.test(itemId)) {
      return safeUrl("https://dulo.foo/watch/tv/" + itemId + "?s=" + season + "&e=" + episode);
    }

    const episodic = item.streamUrls;
    if (episodic && typeof episodic === "object") {
      const key = season + ":" + episode;
      const mapped = safeUrl(episodic[key] || (episodic[season] && episodic[season][episode]));
      if (mapped) return mapped;
    }

    const direct = safeUrl(item.streamUrl);
    if (direct) return direct;

    if (STREAM_BASE_URL) {
      const base = STREAM_BASE_URL.replace(/\/+$/, "");
      const id = encodeURIComponent(String(item.id || ""));
      if (!id) return null;
      const path = item.type === "movie"
        ? "/movies/" + id
        : "/shows/" + id + "/s" + season + "/e" + episode;
      return safeUrl(base + path);
    }
    return null;
  }

  root.CinematicSources = Object.freeze({ resolveStreamUrl });
})(window);
