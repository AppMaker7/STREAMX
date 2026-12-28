const { config, readSession, clearSession } = require("../../_simkl");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const session = readSession(req);
  try {
    const settings = config();
    if (session && session.refresh_token) {
      const body = new URLSearchParams({
        client_id: settings.clientId,
        client_secret: settings.clientSecret,
        token: session.refresh_token
      });
      await fetch("https://api.simkl.com/oauth2/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "CINEMATIC/1.0" },
        body
      });
    }
  } catch (error) { console.warn("SIMKL revoke request did not complete:", error.message); }
  clearSession(res);
  return res.status(200).json({ connected: false });
};
