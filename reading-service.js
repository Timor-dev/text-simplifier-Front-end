(() => {
  const base = "https://reading-level-analyzer.onrender.com";
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  let currentCheck = null;
  let lastHealthy = 0;

  function notify(state) {
    window.dispatchEvent(new CustomEvent("reading-server-status", {detail: state}));
  }

  async function probe() {
    notify("checking");
    const deadline = Date.now() + 100000;
    const delays = [0, 3000, 6000, 12000, 20000, 20000];
    for (const delay of delays) {
      if (Date.now() + delay >= deadline) break;
      if (delay) await pause(delay);
      try {
        const response = await fetch(base + "/api/health", {
          cache: "no-store",
          signal: AbortSignal.timeout(Math.min(18000, deadline - Date.now()))
        });
        if (response.ok && (await response.json()).status === "ok") {
          lastHealthy = Date.now();
          notify("online");
          return true;
        }
      } catch {
        // A sleeping instance can fail the first cross-origin checks.
      }
      notify("waking");
    }
    lastHealthy = 0;
    notify("offline");
    return false;
  }

  async function health(force = false) {
    if (!force && Date.now() - lastHealthy < 15000) return true;
    if (!currentCheck) currentCheck = probe().finally(() => { currentCheck = null; });
    return currentCheck;
  }

  async function request(path, options = {}) {
    if (!await health()) throw new Error("Server not reachable. Click the server status to retry.");
    options.signal?.throwIfAborted();
    try {
      const result = await fetch(base + path, options);
      if (result.status >= 502) lastHealthy = 0;
      return result;
    } catch (error) {
      lastHealthy = 0;
      if (!options.signal?.aborted) void health(true);
      throw error;
    }
  }

  window.ReadingService = {health, request};
})();
