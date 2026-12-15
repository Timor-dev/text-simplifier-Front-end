const API = "https://text-simplifier-backend-vu3s.onrender.com";

async function analyzeAndSimplify(text, mode = "simplify", bullets = null) {
  const r = await fetch(API + "/simplify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, mode, bullets })
  });
  if (!r.ok) {
    let msg = "Server error";
    try { msg = (await r.json()).detail || msg; } catch (e) {}
    throw new Error(msg);
  }
  return await r.json();
}

async function backendStatus() {
  try {
    const r = await fetch(API + "/health");
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
}
