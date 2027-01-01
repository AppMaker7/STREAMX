const { config, readSession, refreshIfNeeded, apiUrl, simklHeaders } = require("../_simkl");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  let settings;
  try { settings = config(); }
  catch { return res.status(503).json({ error: "simkl_setup_required" }); }
  try {
    let session = readSession(req);
    if (!session) return res.status(401).json({ error: "not_connected" });
    session = await refreshIfNeeded(session, res);
    if (!session) return res.status(401).json({ error: "not_connected" });
    const activitiesResponse = await fetch(apiUrl("/sync/activities", settings.clientId), {
      headers: simklHeaders(session, settings.clientId)
    });
    const activities = await activitiesResponse.json().catch(() => ({}));
    if (!activitiesResponse.ok) return res.status(activitiesResponse.status).json(activities);
    const fingerprint = [
      activities?.movies?.playback || "",
      activities?.tv_shows?.playback || "",
      activities?.anime?.playback || ""
    ].join("|");
    if (String(req.query?.since || "") === fingerprint) {
      return res.status(200).json({ changed: false, fingerprint, playbacks: [] });
    }
    const response = await fetch(apiUrl("/sync/playback", settings.clientId), {
      headers: simklHeaders(session, settings.clientId)
    });
    const playbacks = await response.json().catch(() => []);
    if (!response.ok) return res.status(response.status).json(playbacks);
    const items = Array.isArray(playbacks) ? playbacks : [];
    // Enrich paused movie records with Simkl's canonical runtime (minutes).
    // The detail endpoint is edge-cached and does not count against the API quota.
    for (const playback of items) {
      if (playback?.type !== "movie" || !playback.movie) continue;
      const media = playback.movie;
      const simklId = media.ids?.simkl || media.ids?.simkl_id;
      if (!simklId || Number(media.runtime) > 0) continue;
      const detailResponse = await fetch(apiUrl("/movies/" + encodeURIComponent(String(simklId)), settings.clientId), {
        headers: simklHeaders(session, settings.clientId)
      });
      if (!detailResponse.ok) continue;
      const detail = await detailResponse.json().catch(() => ({}));
      const runtime = Number(detail?.runtime || detail?.movie?.runtime || detail?.data?.runtime);
      if (Number.isFinite(runtime) && runtime > 0) media.runtime = runtime;
    }
    // Prefer the provider's exact playhead position when available. SIMKL's
    // percentage is rounded on read, so use it only when an exact position is
    // absent and a runtime is known.
    for (const playback of items) {
      const exactPosition = Number(playback?.current_position ?? playback?.resume_seconds);
      if (Number.isFinite(exactPosition) && exactPosition > 0) {
        playback.resume_seconds = Math.floor(exactPosition);
        continue;
      }
      if (playback?.type !== "movie" || !playback.movie) continue;
      const progress = Number(playback.progress);
      const runtimeMinutes = Number(playback.movie.runtime || playback.runtime);
      if (Number.isFinite(progress) && progress > 0 && Number.isFinite(runtimeMinutes) && runtimeMinutes > 0) {
        playback.resume_seconds = Math.round((progress / 100) * runtimeMinutes * 60);
      }
    }
    return res.status(200).json({ changed: true, fingerprint, playbacks: items });
  } catch (error) {
    console.error("SIMKL playback sync error:", error.message);
    return res.status(500).json({ error: "playback_sync_failed" });
  }
};
