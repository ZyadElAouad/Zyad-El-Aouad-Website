// Reader comments, stored in Supabase. Only approved ones can be read (see supabase/setup.sql).
const { url, key, text } = JSON.parse(document.getElementById("comments-config").textContent);
const box = document.getElementById("comments"), list = box.querySelector(".thread"), form = box.querySelector("form"), status = box.querySelector(".status");
const api = `${url.replace(/\/$/, "")}/rest/v1/comments`, headers = { apikey: key };

const say = t => { const p = document.createElement("p"); p.textContent = t; list.replaceChildren(p); };
async function load() {
  try {
    const r = await fetch(`${api}?slug=eq.${encodeURIComponent(box.dataset.slug)}&approved=is.true&select=author,body,created_at&order=created_at.asc`, { headers });
    if (!r.ok) throw new Error(r.status);
    const rows = await r.json();
    if (!rows.length) return say(text.none);
    list.replaceChildren(...rows.map(c => {
      const d = document.createElement("div"), b = document.createElement("strong"), t = document.createElement("time"), p = document.createElement("p");
      d.className = "bubble"; d.dir = "auto"; b.textContent = c.author; p.textContent = c.body;
      t.dateTime = c.created_at; t.textContent = new Date(c.created_at).toLocaleDateString(box.dataset.locale, { year: "numeric", month: "short", day: "numeric" });
      d.append(b, t, p); return d;
    }));
  } catch { say(text.load); }
}
form.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(form), btn = form.querySelector("button");
  if (f.get("website")) return;                              // filled in only by bots
  btn.disabled = true; status.textContent = "";
  try {
    const r = await fetch(api, { method: "POST", headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ slug: box.dataset.slug, author: f.get("author").trim(), body: f.get("body").trim() }) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); status.textContent = text.sent;
  } catch { status.textContent = text.error; }
  btn.disabled = false;
});
load();
