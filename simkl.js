(() => {
  const button = document.getElementById("simkl-connect");
  if (!button) return;
  const query = new URLSearchParams(location.search);
  async function refreshStatus() {
    try {
      const response = await fetch("/api/auth/simkl/status", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (data.connected) {
        button.textContent = "SIMKL CONNECTED";
        button.classList.add("is-connected");
        button.title = data.username ? "Connected as " + data.username + " · Tap to disconnect" : "Connected · Tap to disconnect";
      } else {
        button.textContent = "CONNECT SIMKL";
        button.classList.remove("is-connected");
        button.title = data.setupRequired ? "SIMKL setup needs the Vercel client secret" : "Connect your SIMKL account";
      }
      button.setAttribute("aria-label", button.title);
    } catch {
      button.textContent = "CONNECT SIMKL";
      button.title = "SIMKL connection status unavailable";
    }
  }
  button.addEventListener("click", async () => {
    if (button.classList.contains("is-connected")) {
      if (!window.confirm("Disconnect SIMKL from CINEMATIC?")) return;
      button.disabled = true;
      try {
        await fetch("/api/auth/simkl/disconnect", {
          method: "POST", credentials: "same-origin",
          headers: { "Content-Type": "application/json" }
        });
      } finally {
        button.disabled = false;
        await refreshStatus();
      }
      return;
    }
    location.href = "/api/auth/simkl/start";
  });
  if (query.get("simkl") === "connected" || query.get("simkl") === "error") {
    history.replaceState(null, "", location.pathname + location.hash);
  }
  refreshStatus();
})();
