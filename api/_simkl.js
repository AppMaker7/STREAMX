const crypto = require("crypto");
const SESSION_COOKIE = "cinematic_simkl_session";
const STATE_COOKIE = "cinematic_simkl_state";
const VERIFIER_COOKIE = "cinematic_simkl_verifier";
const APP_NAME = "cinematic";
const APP_VERSION = "1.0";

function config() {
  const clientId = process.env.SIMKL_CLIENT_ID;
  const clientSecret = process.env.SIMKL_CLIENT_SECRET;
  const redirectUri = process.env.SIMKL_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    const error = new Error("SIMKL_SETUP_REQUIRED");
    error.code = "SIMKL_SETUP_REQUIRED";
    throw error;
  }
  return { clientId, clientSecret, redirectUri };
}
function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(header.split(";").map(part => {
    const index = part.indexOf("=");
    if (index < 0) return ["", ""];
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
  }).filter(([key]) => key));
}
function cookie(name, value, maxAge) {
  const parts = [name + "=" + encodeURIComponent(value), "Path=/", "HttpOnly", "Secure", "SameSite=Lax"];
  if (Number.isFinite(maxAge)) parts.push("Max-Age=" + maxAge);
  return parts.join("; ");
}
function clearCookie(name) { return cookie(name, "", 0); }
function setCookies(res, values) {
  const existing = res.getHeader("Set-Cookie");
  const list = existing ? (Array.isArray(existing) ? existing : [existing]) : [];
  res.setHeader("Set-Cookie", list.concat(values));
}
function encryptionKey() {
  const secret = process.env.SIMKL_CLIENT_SECRET;
  if (!secret) throw new Error("SIMKL_SETUP_REQUIRED");
  return crypto.createHash("sha256").update("CINEMATIC_SIMKL_SESSION_V1:").update(secret).digest();
}
function seal(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}
function unseal(value) {
  if (!value) return null;
  try {
    const raw = Buffer.from(value, "base64url");
    if (raw.length < 29) return null;
    const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
  } catch { return null; }
}
function readSession(req) { return unseal(parseCookies(req)[SESSION_COOKIE]); }
function saveSession(res, session) {
  setCookies(res, [cookie(SESSION_COOKIE, seal(session), 60 * 60 * 24 * 180)]);
}
function clearSession(res) { setCookies(res, [clearCookie(SESSION_COOKIE)]); }
function clearOAuthCookies(res) {
  setCookies(res, [clearCookie(STATE_COOKIE), clearCookie(VERIFIER_COOKIE)]);
}
function apiUrl(path, clientId) {
  const url = new URL(path, "https://api.simkl.com");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("app-name", APP_NAME);
  url.searchParams.set("app-version", APP_VERSION);
  return url;
}
async function refreshIfNeeded(session, res) {
  if (!session || !session.refresh_token) return null;
  if (Number(session.expires_at) > Date.now() + 86400000) return session;
  const settings = config();
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: settings.clientId,
    client_secret: settings.clientSecret,
    refresh_token: session.refresh_token
  });
  const response = await fetch("https://api.simkl.com/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "CINEMATIC/1.0" },
    body
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    clearSession(res);
    return null;
  }
  const next = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || session.refresh_token,
    expires_at: Date.now() + (Number(data.expires_in) || 604800) * 1000
  };
  saveSession(res, next);
  return next;
}
function simklHeaders(session, clientId) {
  return {
    Authorization: "Bearer " + session.access_token,
    "simkl-api-key": clientId,
    "Content-Type": "application/json",
    "User-Agent": "CINEMATIC/1.0"
  };
}
module.exports = {
  SESSION_COOKIE, STATE_COOKIE, VERIFIER_COOKIE, config, parseCookies,
  cookie, setCookies, clearOAuthCookies, seal, readSession, saveSession,
  clearSession, apiUrl, refreshIfNeeded, simklHeaders
};
