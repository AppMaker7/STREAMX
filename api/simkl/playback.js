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
    const response = await fetch(apiUrl("/sync/playback", settings.clientId), {
      headers: simklHeaders(session, settings.clientId)
    });
    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
  } catch (error) {
    console.error("SIMKL playback sync error:", error.message);
    return res.status(500).json({ error: "playback_sync_failed" });
  }
};
