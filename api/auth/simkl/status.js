const { config, readSession, refreshIfNeeded, apiUrl, simklHeaders, clearSession } = require("../../_simkl");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  let settings;
  try { settings = config(); }
  catch { return res.status(503).json({ connected: false, setupRequired: true }); }
  try {
    let session = readSession(req);
    if (!session) return res.status(200).json({ connected: false });
    session = await refreshIfNeeded(session, res);
    if (!session) return res.status(200).json({ connected: false });
    const response = await fetch(apiUrl("/users/settings", settings.clientId), {
      headers: simklHeaders(session, settings.clientId)
    });
    if (!response.ok) {
      if (response.status === 401) clearSession(res);
      return res.status(200).json({ connected: false });
    }
    const data = await response.json().catch(() => ({}));
    const user = data.user || {};
    return res.status(200).json({
      connected: true,
      username: user.name || user.username || "",
      avatar: user.images && user.images.avatar || ""
    });
  } catch (error) {
    console.error("SIMKL status error:", error.message);
    return res.status(500).json({ connected: false, error: "status_unavailable" });
  }
};
