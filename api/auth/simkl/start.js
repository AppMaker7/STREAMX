const crypto = require("crypto");
const { config, cookie, setCookies, STATE_COOKIE, VERIFIER_COOKIE } = require("../../_simkl");
module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  let settings;
  try { settings = config(); }
  catch { return res.status(503).send("SIMKL is not configured yet. Add SIMKL_CLIENT_SECRET in Vercel."); }
  const state = crypto.randomBytes(32).toString("base64url");
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  setCookies(res, [cookie(STATE_COOKIE, state, 600), cookie(VERIFIER_COOKIE, verifier, 600)]);
  const authorize = new URL("https://simkl.com/oauth2/authorize");
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("client_id", settings.clientId);
  authorize.searchParams.set("redirect_uri", settings.redirectUri);
  authorize.searchParams.set("scope", "media:read media:write");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("code_challenge", challenge);
  authorize.searchParams.set("code_challenge_method", "S256");
  res.writeHead(302, { Location: authorize.toString(), "Cache-Control": "no-store" });
  res.end();
};
