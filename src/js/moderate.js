const cfg = JSON.parse(document.getElementById("cfg").textContent), base = cfg.url.replace(/\/$/, "");
const login = document.getElementById("login"), queue = document.getElementById("queue"), status = document.getElementById("status");
let token = "";                                            // kept in memory only: closing the tab signs you out
const call = async (path, opt = {}) => {
  const r = await fetch(base + path, { ...opt, headers: { apikey: cfg.key, "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...opt.headers } });
  if (!r.ok) throw new Error(r.status);
  return r.status === 204 ? null : r.json().catch(() => null);
};
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
async function show() {
  const rows = await call("/rest/v1/comments?select=*&order=approved.asc,created_at.desc&limit=200");
  const waiting = rows.filter(r => !r.approved).length;
  status.textContent = waiting ? `${waiting} waiting for approval` : "Nothing waiting. Approved comments are below.";
  queue.replaceChildren(...rows.map(r => {
    const d = el("div", "", "bubble"), act = el("div", "", "controls"), rm = el("button", "Delete", "more");
    d.append(el("strong", r.author), el("time", new Date(r.created_at).toLocaleString()), el("p", r.body), el("p", `On: ${r.slug}`));
    const go = opt => async () => { try { await call(`/rest/v1/comments?id=eq.${r.id}`, { ...opt, headers: { Prefer: "return=minimal" } }); await show(); } catch { status.textContent = "That didn't save. Reload the page and sign in again."; } };
    const ok = el("button", r.approved ? "Hide" : "Approve", r.approved ? "more" : "btn");
    ok.onclick = go({ method: "PATCH", body: JSON.stringify({ approved: !r.approved }) });
    let armed = false; const del = go({ method: "DELETE" });
    rm.onclick = () => { if (armed) return del(); armed = true; rm.textContent = "Press again to delete for good"; };
    act.append(ok, rm); d.append(act); return d;
  }));
}
login.addEventListener("submit", async e => {
  e.preventDefault(); const f = new FormData(login);
  try {
    token = (await call("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) })).access_token;
    login.hidden = true; login.style.display = "none"; await show();
  } catch { status.textContent = "Sign-in failed. Check the email and password you set in Supabase."; }
});
