const { config, parseCookies, clearOAuthCookies, setCookies, cookie, seal, SESSION_COOKIE } = require("../../_simkl");
module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).send("Method not allowed.");
  const params = new URL(req.url, "https://cinematictv.vercel.app").searchParams;
  const code = params.get("code");
  const returnedState = params.get("state");
  const issuer = params.get("iss");
  const cookies = parseCookies(req);
  const fail = reason => {
    clearOAuthCookies(res);
    res.writeHead(302, { Location: "/?simkl=error&reason=" + encodeURIComponent(reason), "Cache-Control": "no-store" });
    res.end();
  };
  if (!code || !returnedState || !cookies.cinematic_simkl_state ||
      returnedState !== cookies.cinematic_simkl_state ||
      !cookies.cinematic_simkl_verifier || issuer !== "https://simkl.com") return fail("verification");
  let settings;
  try { settings = config(); }
  catch { return res.status(503).send("SIMKL server setup is incomplete. Add SIMKL_CLIENT_SECRET in Vercel."); }
  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: settings.clientId,
      client_secret: settings.clientSecret,
      code,
      redirect_uri: settings.redirectUri,
      code_verifier: cookies.cinematic_simkl_verifier
    });
    const tokenResponse = await fetch("https://api.simkl.com/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "CINEMATIC/1.0" },
      body
    });
    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok || !tokenData.access_token || !tokenData.refresh_token) {
      console.error("SIMKL token exchange failed:", tokenData.error || tokenResponse.status);
      return fail("token");
    }
    const session = {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: Date.now() + (Number(tokenData.expires_in) || 604800) * 1000
    };
    setCookies(res, [
      cookie(SESSION_COOKIE, seal(session), 15552000),
      "cinematic_simkl_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
      "cinematic_simkl_verifier=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
    ]);
    res.writeHead(302, { Location: "/?simkl=connected", "Cache-Control": "no-store" });
    res.end();
  } catch (error) {
    console.error("SIMKL callback error:", error.message);
    fail("server");
  }
};
