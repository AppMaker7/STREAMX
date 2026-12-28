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

    // Movie IDs extracted from the Dulo Movies catalog page.
    // Dulo movie watch routes use /watch/movie/{id}.
    const itemId = String(item.id || "");
    const duloMovieIds = new Set([
      "1003596", "1170608", "1620334", "969681", "1457866",
      "771", "1145110", "940009", "1260649", "1368337",
      "1562642", "1623160", "693134", "1300968", "438631"
    ]);
    if (item.type === "movie" && duloMovieIds.has(itemId)) {
      return safeUrl("https://dulo.foo/watch/movie/" + itemId);
    }
    if (item.type !== "movie" && itemId === "224377") {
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
